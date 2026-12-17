import { _MNGR } from '@/main'
import * as TabMementoType from './tab_memento.type'


/**
 * [Class] Memento
 * @description 작업정보를 실시간으로 저장하고, 
 *  필요 시 복원하는 기능을 하는 클래스. (Ctrl+Z, Ctrl+Y 기능)
 */
export class TabMemento {
    // [Config] 히스토리 최대 보관 개수. 초과 시 오래된 것부터 제거.
    static readonly MAX_HISTORY_SIZE = 50;

    id: TabMementoType.ID = null; 
    history: TabMementoType.History = [];
    nowOrder: number = -1;
    
    constructor() {}

    static get origin(): TabMementoType.TabMemento {
        return {
            tab_memento: {
                id: null,
                history: [],
                nowOrder: -1,
            },
        };
    }
    get serialize(): TabMementoType.TabMemento {
        return {
            tab_memento: {
                id: this.id,
                history: this.history,
                nowOrder: this.nowOrder,
            },
        };
    }
    set serialize(data: TabMementoType.TabMemento) {
        this.id = data.tab_memento.id;
        this.history = data.tab_memento.history;
        this.nowOrder = data.tab_memento.nowOrder;
    }

    Init() {
        this.serialize = TabMemento.origin;
    }

    /**
     * [Function] Exec
     * @description 명령 저장
     * @param command 'diagram' | 'space-move'
     * @param works [
        {
            before: diagram.serialize,
            after : diagram.serialize
        },
        {
            before: diagram.serialize,
            after : diagram.serialize
        },...(배열)]
     */
    Exec(object: any) {

        // [Now] 미래 시점으로 1 증가
        this.nowOrder++;
        
        // [Redo] 미래 데이터 제거
        this.history.splice(this.nowOrder);
        
        // [Exec] 새로운 데이터 추가
        this.history.push(object);

        // [Limit] 최대 크기 초과 시 가장 오래된 항목부터 제거
        this.TrimHistory();
    }

    /**
     * [Function] TrimHistory
     * @description 히스토리가 최대 크기를 초과하면 오래된 항목을 제거하고,
     *  잘라낸 개수만큼 nowOrder도 함께 보정한다.
     * @returns 실제로 잘라냈으면 true, 아니면 false
     */
    TrimHistory(): boolean {
        const overflow = this.history.length - TabMemento.MAX_HISTORY_SIZE;
        if(overflow <= 0) { return false; }

        this.history.splice(0, overflow);
        this.nowOrder -= overflow;

        // [Safety] 혹시 모를 음수 방지.
        if(this.nowOrder < -1) {
            this.nowOrder = -1;
        }
        return true;
    }

    /**
     * [Function] Redo
     * @description 앞으로 돌리기 (Ctrl + Y)
     */
    async Redo() {
        // [Validation] 미래 시점이 없다면 리턴.
        if(this.nowOrder >= this.history.length - 1) {return;}

        this.nowOrder++;
    }

    /**
     * [Function] Undo
     * @description 뒤로 돌리기 (Ctrl + Z)
     */
    async Undo()
    {
        // [Validation] 과거 시점이 없다면 리턴.
        if(this.nowOrder < 0) {return;}    

        this.nowOrder--;
    }
}


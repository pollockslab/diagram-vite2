import { _DPR, _VIEW, _CTRL, _REMO, _LOOP, _SPCE, _MNGR } from '@/main'
import * as DiagramsType from '@/diagrams/diagrams.type'
import * as ManagerType from '@/manager/manager.type'

import * as _POINTER_DEFAULT from './manager.controller.pointer.default'
import * as _POINTER_MULTISELECT from './manager.controller.pointer.multiselect'
import * as _POINTER_DELETE from './manager.controller.pointer.delete'
import * as _POINTER_SPACE from './manager.controller.pointer.space'
import * as _POINTER_EDIT from './manager.controller.pointer.edit'

import * as _ADD_SQUARE from './manager.controller.add.square'

export const down = {
    list: [] as DiagramsType.Instance[],
    view: {
        x: 0,
        y: 0,
        
    },
    dia: {
        x: 0, 
        y: 0.
    }
};

// [Mapping] 리모콘 버튼마다 호출할 페이지 매핑.
const RemoconButtons: Record<string, ManagerType.ControllerAction> = {
    // [Pointer]
    'pointer-default'       : _POINTER_DEFAULT,
    'pointer-multiselect'   : _POINTER_MULTISELECT,
    'pointer-delete'        : _POINTER_DELETE,
    'pointer-space'         : _POINTER_SPACE,
    'pointer-edit'          : _POINTER_EDIT,

    // [Add Diagram]
    'add-square'            : _ADD_SQUARE,
}

export async function Down() {
    try {
        // FIXEME: 이곳에서 사용할 IDB 트랜잭션 생성해야 try catch 이용가능
        // 근데 이 단계에서는 알수가 없네. 어떤 idb 필요한지
        // 하위단계에서 idb 트랜잭션 생성후에 작업하다 오류나도 이곳 catch 로 오겠지
        // 근데 이곳으로 온다고 해도, 했던 작업을 되돌리는 방법을 몰라
        // ㄴ 최악: 각 하위에서 처리
        // 더 나은방법: 공통의 초기화 함수명칭을 정하고, 이곳에서 호출해주기
        // 근데 각자 만들어야 되는거면 `최악`이랑 같은거 아닌가
        // 오히려 한번 더 거치니까 안좋은가?
        _CTRL.CursorStyle(_REMO.selected);

        down.list = [];
        const spaceX = _VIEW.SpaceX(_CTRL.down.offsetX);
        const spaceY = _VIEW.SpaceY(_CTRL.down.offsetY);
        down.list = _SPCE.collision.Point(spaceX, spaceY);

        await RemoconButtons[_REMO.selected]?.Down?.();
    }
    catch(error) {
        console.error('error', error);
    }
}

export async function Drag() {
    try {
        await RemoconButtons[_REMO.selected]?.Drag?.();  
    }
    catch(error) {
        console.error('error', error);
    }  
}

export async function Hover() {
    try {
        await RemoconButtons[_REMO.selected]?.Hover?.();
    }
    catch(error) {
        console.error('error', error);
    }
}

export async function Up() {
    try {
        await RemoconButtons[_REMO.selected]?.Up?.();
    }
    catch(error) {
        console.error('error', error);
    }
}

export async function Click() {
    try {
        await RemoconButtons[_REMO.selected]?.Click?.();
    }
    catch(error) {
        console.error('error', error);
    }
}

export async function Dblclick() {
    try {
        await RemoconButtons[_REMO.selected]?.Dblclick?.();
    }
    catch(error) {
        console.error('error', error);
        return;
    }
}
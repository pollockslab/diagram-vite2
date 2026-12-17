import { _MNGR, _STOR, _SETT, _TAB, _METO, _VIEW } from '@/main'
import * as IndexeddbType from '@/engines/indexeddb/indexeddb.type'
import{ Tab } from '@/tab/tab'
import{ TabMemento } from '@/tab_memento/tab_memento'
import { MultiKeyMap } from '@/engines/multikeymap/multikeymap'

/**
 * [Function] Init
 * @description '/main.ts' 에서 로드된 모듈을 가지고 작업환경을 초기화 하는 함수.  
 * 1. 셋팅값 불러오기
 * 2. 최근 탭 불러오기
 */
export async function Init() {
    let openTabID: string | null = null;
    try {
        await _STOR.Transaction(['settings', 'tab'], 
            'readwrite', async (cmd) => {
        
            const settings = await cmd.Get('settings', '1');
            if(settings) {_SETT.serialize = settings;}
            
            openTabID = _SETT.open.tab.id;
            if(!openTabID) {
                const origin = Tab.origin;
                origin.tab.id = crypto.randomUUID();
                await cmd.Add('tab', origin);
                openTabID = origin.tab.id;
            }
        });
    }
    catch(error) {
        console.error('error', error);
        return;
    }
    if(openTabID) {await OpenWorkspace(openTabID);}
    _MNGR.render.Draw();
}

/**
 * @function OpenWorkspace
 * @description 전달받은 탭 ID를 기준으로 작업 환경을 열고 마지막 작업 위치가 화면 중앙에 오도록 로드합니다.
 * @param {string} tabID - 열려는 대상 탭의 식별자
 * @returns {Promise<void>}
 * @flow
 * 1. 파라미터로 받은 `tabID` 확인
 * 2. `tabID` 기준으로 탭의 메멘토 리스트 조회(탭당 메멘토 리스트 1개)
 * 3. 마지막 기록된 메멘토 항목 확인(없을 경우 기본 좌표 `(0, 0)` 및 기본 스페이스 폴백)
 * 4. 메멘토에 포함된 다이어그램 정보 확인
 * 5. 대상 다이어그램이 속한 스페이스(부모) ID 확인
 * 6. 대상 다이어그램의 `(x, y)` 좌표 확인
 * 7. 다이어그램 좌표 주변의 `1000x1000` 그리드 셀 중 현재 화면 크기에 걸치는 범위만큼 스페이스/데이터 로드
 * 8. 대상 다이어그램이 화면 중앙에 위치하도록 뷰 기준점 세팅 및 화면 렌더(`Draw`)
 */
export async function OpenWorkspace(tabID: string) {
     try {
        await _STOR.Transaction(['settings', 'tab', 'tab_memento'], 
            'readwrite', async (cmd) => {
            
            _TAB.Init();
            const tab = await cmd.Get('tab', tabID);
            if(!tab) {throw new Error(`탭오류: ${tabID}`);}
            _TAB.serialize = tab;

            _METO.Init();
            const memento = await cmd.Get('tab_memento', tabID);
            if(!memento) {
                const origin = TabMemento.origin;
                origin.tab_memento.id = tabID;
                await cmd.Add('tab_memento', origin);
            }
            _METO.serialize = memento;
            _METO.TrimHistory();

            

            // 테스트차 메멘토 넣어보자
            // _METO.Exec({
            //     // 뷰 시리얼라이즈, 탭, 스페이스, 움직인 다이어그램들
                
            //     serialize: {
            //         view: _VIEW.serialize,
            //         tab: _TAB.serialize, // 탭은 쓸데없이 즐겨찾기도 들어가는데
                    

            //     }
            // })

            // const diagram = GetLastSelectedDiagram();
            const diagram = _MNGR.diagram.Create({type: 'Rect'});
            console.log(diagram)
            if(!diagram) {
                _VIEW.x = 80;
                _VIEW.y = 0;
            }
            else {
                _VIEW.x = 100;
                _VIEW.y = -100;
            }
            console.log(_METO.history[_METO.nowOrder]);
            // 메멘토를 테스트 해보고싶으면
            // 탭-스페이스 거쳐서 화면에 다이어그램을 저장시켜야돼

           
        });
    }
    catch(error) {
        console.error('error', error);
        // 초기화 해야될거 (tab, tab_memento)
        _TAB.Init();
        _METO.Init();

        return;
    }
}

/**
 * 저장할거 : 탭, 메멘토, 스페이스, 셋팅에 최근 탭
 * @param tabID 
 */
export async function SaveWorkspace(tabID: string) {
    // await _MNGR.tab.LoadTX(cmd);
    // await _MNGR.tab_memento.LoadTX(cmd);
    // await _MNGR.space.LoadTX(cmd);
    
    // // [Update]
    // await cmd.Put('settings', _SETT.serialize);
    // await cmd.Put('tab', _TAB.serialize);
}

/**
 * 현재 로드된 탭과 메멘토 이력을 기준으로 마지막으로 선택된 다이어그램을 가져옵니다.
 * 최근 참조 대상을 우선 확인하고, 없거나 유효하지 않으면 메멘토 이력에서 탐색합니다.
 */
export function GetLastSelectedDiagram(): any {
    return null;
}



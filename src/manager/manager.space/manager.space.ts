import { _VIEW, _TAB, _SPCE, _STOR, _MNGR } from '@/main'
import * as IndexeddbType from '@/engines/indexeddb/indexeddb.type'
import * as DiagramsType from '@/diagrams/diagrams.type'

import * as ManagerSpaceOpen from './manager.space.open'
import * as ManagerSpaceView from './manager.space.view'
import * as ManagerSpaceGrid from './manager.space.grid'


/**
 * [필요 함수 목록]
 * [space]
 * 1. LoadTX() // Init 개념으로. 현재 tab.open.space.id, view(x,y) 기준으로 동기화.
 * 2. 
 * 
 * [space.grid]
 * 1. SelectTX() // 그리드 조회해오기. 그리드 관련 diagrams 은
 */
export async function Load(): Promise<void> {
 
    await _STOR.Transaction(['space_grid', 'diagram'], 'readwrite', async (cmd) => {
        await LoadTX(cmd);
    });
}
export async function LoadTX(cmd: IndexeddbType.StoreCommand): Promise<void> {
    await ManagerSpaceOpen.LoadTX(cmd);
    await ManagerSpaceView.LoadTX(cmd);

    console.log(ManagerSpaceGrid.GetCellPoint(2023, -500));
       console.log('여기요')
    
}

// 함수 만들고 _SPCE 에 함수 이전할지 보자
export function Update(diagram: DiagramsType.Instance) {
    // 필요한 목록
    // 1. 추가되거나 idb에서 꺼내오거나 등등
    // _SPCE 에 등록을 해야함
    // 2. 다이어그램단위로

    // 다이어그램즈에 등록하기
    // 이미 있는거면?
    // 그리드에서 해당되는거 뺀 이후에 다시 그리드 넣어야함
    // 그리드에서 빼고 다시 넣는거에서: 체인 있으면 체인도 다시 그리드 
    if(!diagram.id) {return;}
    
    // [Validation] 이미 저장된 다이어그램이라면
    if(_SPCE.diagrams.has(diagram.id)) {
        
        
        // 일단 제거나 해보자
        // 근데 다이어그램 타입마다 가져올 렉트라던가 다른데
        // const point = ManagerSpaceGrid.GetCellPoint(, -500);
        // _SPCE.grid.Get([])

        // Diagram.GetRect() 만들던가
        // 필요한건, 포지션이야

        // 그리드에서 정보를 제거하는 함수를 만들어 병신아
        const points = diagram.GetAnchorPoints(1000, 1000);
        // 포인트 수만큼 업데이트 대상이긴 하지
        // for(const point of points) {
            
        // }
        
    }

    // 메모리야 계속 바꾼다지만, IDB 에 그리드 수정하는거는 타이머로 예약거는식으로 하자

    // 타이머 여기에 써먹으면 좋을듯. 근데 기존 타이머는 너무 빠르니까
    // 타이머 기능중에, 0.1초정도로 or 계속 같은키로 넣는다면 시간연장?
  
}


/**
 * @description 현재 _SPCE 정보 기준으로, 다이어그램 생성.
 * @param cmd 
 */
async function InsertDiagramTX(
    cmd: IndexeddbType.StoreCommand,
    data: {type: DiagramsType.ClassName; [key: string]: unknown} | DiagramsType.serialize.Union,
) {
    // 1. 데이터 토대로 다이어그램 생성.
    const diagram = await _MNGR.diagram.InsertTX(cmd, data);

    // 2. 스페이스에 추가
    _SPCE.Update(diagram);

    /**
     * 2-1. 이걸 여기서 먼저 만들어보자.
     * 할일)
     * 1. _SPCE.diagrams 에 있는지 확인. 없으면 추가
     * 2. 추가 잘 안됐으면 반려플래그 하나 세우기.
     * 
     * 3. _SPCE.grid 에 추가하기.
     */


    // 3. 그리드 업데이트


}

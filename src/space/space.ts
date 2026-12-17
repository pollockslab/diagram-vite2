import { _MNGR } from '@/main'
import { MultiKeyMap } from '@/engines/multikeymap/multikeymap'
import * as DiagramsType from '@/diagrams/diagrams.type'
import { SpaceGridCell } from './space.grid/space.grid.cell'
import * as SpaceCollision from './space.collision'
import * as SpaceType from './space.type'

const GRID_WIDTH  = SpaceGridCell.GRID_WIDTH;
const GRID_HEIGHT = SpaceGridCell.GRID_HEIGHT;

export class Space {
    id: SpaceType.ID = null;
    // NOTE: 체인 <- 그리드에 포함필요 (기울기로 구할까?)
    collision = SpaceCollision;
    // NOTE: manager.space 에서 <[x1000,y1000], SpaceGridCell> 로 추가
    grid = new MultiKeyMap();
    diagrams: Map<string, DiagramsType.Instance> = new Map();
    
    constructor() {}
    
    Init() {
        this.id = null;
        this.grid.DeleteAll();
        this.diagrams.clear();
    }

    // _MNGR 에서 업데이트를 만들고, _SPCE 에서는 각 자식모듈에 따로 추가하는
    // 기능만 만들자. 여기에서 판단을 하면 _MNGR 이랑 짬뽕됨
    Update(diagram: DiagramsType.Instance) {
        const cell = new SpaceGridCell();
        // cell.serialize = serialize;
        // this.grid.Set([col, row], cell);

        // [Diagrams]
        // cell 의 목록을 추출해서 나온 다이어그램객체를 넣어야되는데
        // manager 에서 조회해서 가져와야되는데
        // 매번 전부 조회는 안되고. 어떻게 연산 덜할까

        // 파라미터로 받으면,
        // 기존에 있던 다이어그램인지 먼저 확인후에,
        // 있다면, 변경된게 있는지 체크.
        // 없으면 continue;
        // 있으면 체크해야지

    }

    GetCellPoint(x: number, y: number): {x: number, y: number} {
        return {
            x: Math.floor(x/GRID_WIDTH)*GRID_WIDTH,
            y: Math.floor(y/GRID_HEIGHT)*GRID_HEIGHT,
        };
    }
    FindGrid(diagramID: DiagramsType.ID) {
        if(!diagramID) {return;}
        const diagram = this.diagrams.get(diagramID);
        if(!diagram) {return;}

        // x, y 를 넣자고 생각하니 꼬였음. Rect부터 x, y 가 없음
        // 방법1. 다이어그램코어마다 x,y 꺼내오는 함수를 오버라이딩 식으로 만든다
        // 방법2. x,y 를 axis 에 넣는다
        // 방법3. 각 다이어그램마다 x,y 를 가진다

        // 근데 다이어그램코어마다 getter 로 x,y 가져오게 하는게 나아보이는데
        // 
        // const point = this.GetCellPoint(diagram)
    }
}


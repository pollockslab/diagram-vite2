import { _VIEW, _SPCE, _MNGR } from '@/main'
import * as DiagramsType from '@/diagrams/diagrams.type'

export function List(): DiagramsType.Instance[] {
    const idList = GetIDList();
    const instanceList = GetInstanceList(idList);
    
    // [Sort] 오래된 것부터 (오름차순)
    instanceList.sort((a, b) => a.zIndex - b.zIndex);
    return instanceList;
}

function GetIDList(): string[] {
    
    const pointList = _MNGR.space_grid.GetCellPoints(_VIEW.GetRect());
    const idSet = new Set<string>(); 
    for(const point of pointList) {
        const grid = _SPCE.grid.Get(point); 
        if(!grid) {continue;}
        for(const childID of grid.list) {
            idSet.add(childID);
        }
    }
    return [...idSet.values()];
}

function GetInstanceList(idList: string[]): DiagramsType.Instance[] {
    const diagrams: DiagramsType.Instance[] = []; 
    for(const id of idList) {
        const instance = _SPCE.diagrams.get(id);
        if(!instance) {continue;}
        diagrams.push(instance);
    }
    return diagrams;
}

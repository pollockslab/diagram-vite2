import { _VIEW } from '@/main'
import * as ManagerViewDiagram from './manager.view.diagram'


export function Draw() {
    _VIEW.ClearRect();

    // [Background]
    _VIEW.background.Draw();

    // [Diagrams]
    _VIEW.board.Draw(ManagerViewDiagram.List());

    // [Effects]
    // _VIEW.effect.AddSquare(0, 0, 100, 100, 'skyblue');
    _VIEW.effect.AddPoint(0, 0, 'green');
    _VIEW.effect.Draw();
}



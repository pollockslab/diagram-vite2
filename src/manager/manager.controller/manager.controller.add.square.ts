import { _VIEW, _CTRL, _LOOP, _MNGR } from '@/main'
import * as Diagrams from '@/diagrams/diagrams'

// NOTE: hover시에 보여주기용 사각형 생성
// FIXME: 로드되지 않은상태에서 _MNGR 호출해서 오류
// const dummy = _MNGR.diagram.Create({type: 'Rect'});

export async function Down() {
}

export async function Drag() {
    _LOOP.Command('render', 'drag-square', _MNGR.loop.render.Drag);
}

export async function Hover() {
    // 루프에 dummy 그려달라 해야됨.
    
}

export async function Up() {
    
    console.log('왜')
    const downX = _VIEW.SpaceX(_CTRL.down.offsetX);
    const downY = _VIEW.SpaceY(_CTRL.down.offsetY);
    const upX   = _VIEW.SpaceX(_CTRL.up.offsetX);
    const upY   = _VIEW.SpaceY(_CTRL.up.offsetY);

    const x = Math.min(downX, upX);
    const y = Math.min(downY, upY);
    const w = Math.abs(upX - downX);
    const h = Math.abs(upY - downY);


    // const instance = Diagrams.Class.Square.create({
    //     square: {x, y, w, h}
    // });
    // const instance = Diagrams.Class.Memo.create({
    //     square: {x, y, w, h},
    //     memo: {backgroundColor: 'green', text: '그린'},
    // });
    // _MNGR.diagram.Insert(instance.serialize);
    // _MNGR.render.Draw();
    /// ㄴ 이전 작업
    const dummy = _MNGR.diagram.Create({
        type: 'Rect',
        rect: {
            x:x, y:y, width:w, height:h,
        },
    });
    console.log(dummy);
    // 매니저 스페이스에 추가해달라 하기?
    // 그럼 여기에서 굳이 더미를 만들 필요는 없지.
    // 정보만 넘겨주자
}

export async function Click() {
    const upX   = _VIEW.SpaceX(_CTRL.up.offsetX);
    const upY   = _VIEW.SpaceY(_CTRL.up.offsetY);

    // const instance = new Diagrams.Class.Square({
    //     square: {x: upX, y: upY}
    // });
    // const instance = Diagrams.Class.Memo.create({
    //     square: {x: upX, y: upY},
    //     memo: {backgroundColor: 'green', text: '그린'},
    // });

    // _MNGR.diagram.Insert(instance.serialize);
    // _MNGR.render.Draw();

    const dummy = _MNGR.diagram.Create({
        type: 'Rect',
        rect: {
            x: upX, y: upY,
        },
    });
    console.log(dummy);
}
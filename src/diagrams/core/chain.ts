import { _DPR } from '@/main'
import * as DiagramsType from '../diagrams.type'
import { Axis } from './axis'

export class Chain extends Axis {
    chain = {
        diagram1: {
            id: null as DiagramsType.ID,
            x : 0    as number,
            y : 0    as number,
        }, 
        diagram2: {
            id: null as DiagramsType.ID,
            x : 0    as number,
            y : 0    as number,
        },
    };
    constructor() {super();}

    static get origin(): DiagramsType.serialize.core.Chain {
        return {
            ...super.origin,
            chain: {
                diagram1: {
                    id: null,
                    x : 0,
                    y : 0,
                },
                diagram2: {
                    id: null,
                    x : 0,
                    y : 0,
                },
            },
        };
    }
    get serialize(): DiagramsType.serialize.core.Chain {
        return {
            ...super.serialize,
            chain: {
                diagram1: {
                    id: this.chain.diagram1.id,
                    x : this.chain.diagram1. x,
                    y : this.chain.diagram1. y,
                },
                diagram2: {
                    id: this.chain.diagram2.id,
                    x : this.chain.diagram2. x,
                    y : this.chain.diagram2. y,
                },
            }
        };
    }
    set serialize(data: DiagramsType.serialize.core.Chain) {
        // [Axis]
        super.serialize = data; 

        // [Chain]
        this.chain.diagram1.id = data.chain.diagram1.id;
        this.chain.diagram1. x = data.chain.diagram1. x;
        this.chain.diagram1. y = data.chain.diagram1. y;

        this.chain.diagram2.id = data.chain.diagram2.id;
        this.chain.diagram2. x = data.chain.diagram2. x;
        this.chain.diagram2. y = data.chain.diagram2. y;
    }

    GetAnchorPoints(_width?: number, _height?: number): {x: number, y: number}[] {
        if(typeof _width !== 'number' || typeof _height !== 'number') {
            return [];
        }
        // 기울기
        const startX = Math.min(this.chain.diagram1.x, this.chain.diagram2.x);
        const endX = Math.max(this.chain.diagram1.x, this.chain.diagram2.x);
        
        const fx = (x: number) => {
            const gradient = 
            (this.chain.diagram2.y-this.chain.diagram1.y)
            /(this.chain.diagram2.x-this.chain.diagram1.x);
            return (x-startX)*gradient;
        }

        const list: {x: number, y: number}[] = [];
        // line 은 기울기고, w,h를 동시에 만족시킬수 없어
        for(let col=startX; col<endX; col+=_width) {
            const floorX = Math.floor(col/_width)*_width;
            const floorY = Math.floor(fx(col)/_height)*_height;

            list.push({x: floorX, y: floorY});
        }
        return list;
    }
}
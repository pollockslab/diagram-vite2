export type ID = null | string;
export interface TabMemento {
    tab_memento: {
        id      : ID;
        history : History;
        nowOrder: number;
    };
}

export type History = any[];


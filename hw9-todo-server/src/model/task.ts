export type Task = {
    id: number,
    title: string,
    completed: boolean
}

export type NewTaskInput = {
    title: string,
}

export type TaskPatchInput = {
    title?: string,
    completed?: boolean
}
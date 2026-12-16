import type {NewTaskInput, Task, TaskPatchInput} from "../model/task.js";

// TaskService - контракт (интерфейс)
export type ServiceResult<T> =
    | { ok: true; value: T }
    | { ok: false; reason: ServiceFailureReason }

export type ServiceFailureReason =
    | "not-found" | "conflict"

export interface TaskService {

    addTask(input: NewTaskInput): ServiceResult<Task>

    updateTask(id: number, input: TaskPatchInput): ServiceResult<Task>

    deleteTask(id: number): ServiceResult<Task>
}
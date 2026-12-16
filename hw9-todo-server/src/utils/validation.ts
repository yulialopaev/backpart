import type {NewTaskInput, TaskPatchInput} from "../model/task.js";


// validation - проверки
export function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function hasOnlyKeys(value: Record<string, unknown>, allowedKeys: readonly string[]): boolean {
    return Object.keys(value).every(key => allowedKeys.includes(key));
}

export function isNewTaskInput(value: unknown): value is NewTaskInput {
    if (!isRecord(value) || !hasOnlyKeys(value, ["title", "completed"]))
        return false;

    return (
        typeof value.title === "string" &&
        value.title.trim() !== ""
    )
}

export function isTaskPatchInput(value: unknown): value is TaskPatchInput {
    if (!isRecord(value) || !hasOnlyKeys(value, ["title", "completed"]))
        return false;

    if (value.title !== undefined && typeof value.title !== "string")
        return false;

    if (value.completed !== undefined && typeof value.completed !== "boolean")
        return false;

    return true;
}

export function parsePositiveId(value: string | null): number | null {
    if (value === null || !/^[1-9]\d*$/.test(value)) {
        return null;
    }

    const id = Number(value);
    return Number.isSafeInteger(id) ? id : null;
}
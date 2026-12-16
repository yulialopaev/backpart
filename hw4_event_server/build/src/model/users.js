import { appEvents } from "../events.js";
const users = [
    { id: 1, username: "Alina" },
    { id: 2, username: "Bob" },
    { id: 3, username: "Charlie" },
];
export function getAllUsers() {
    return users.map(user => ({ ...user }));
}
export function addUser(user) {
    const alreadyExists = users.some((localUser) => localUser.id === user.id);
    if (alreadyExists)
        return false;
    const newUser = { ...user, username: user.username.trim() };
    users.push(newUser);
    appEvents.emit("user:created", newUser);
    return true;
}
export function deleteUser(id) {
    const deletedUserIndex = users.findIndex((user) => user.id === id);
    if (deletedUserIndex === -1) {
        return false;
    }
    users.splice(deletedUserIndex, 1);
    appEvents.emit("user:deleted", users);
    return true;
}
//# sourceMappingURL=users.js.map
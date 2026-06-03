import {assert, near} from "near-sdk-js";

export function assertOwner(ownerId: string): void {
    assert(near.predecessorAccountId() === ownerId, "Unauthorized");
}

export function onlyOwner(contract: { _owner: string }, target: () => void): void {
    near.log("start onlyOwner");
    assertOwner(contract._owner);

    near.log("end onlyOwner");
    target();
}

export function changeOwner(contract: { _owner: string }, newOwner: string): void {
    onlyOwner(contract, () => _changeOwner(contract, newOwner));
}

export function getOwner(contract: { _owner: string }): string {
    return contract._owner;
}

function _changeOwner(contract: { _owner: string }, newOwner: string): void {
    assert(contract._owner !== newOwner, "new owner must be different from current owner");
    contract._owner = newOwner;
}
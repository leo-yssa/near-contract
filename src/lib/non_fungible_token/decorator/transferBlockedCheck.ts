import {assert} from "near-sdk-js";

export function TransferBlockedCheck(target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;

    descriptor.value = function (...args: any[]) {
        assert(!this.transfer_blocked, `This collection is blocked from transfer `);
        return originalMethod.apply(this, args);
    };

    return descriptor;
}
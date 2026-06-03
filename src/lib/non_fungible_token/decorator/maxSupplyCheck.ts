import {assert} from "near-sdk-js";

export function MaxSupplyCheck(target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;

    descriptor.value = function (...args: any[]) {
        if(this.max_total_supply>0){
            assert(this.owner_by_id.length < this.max_total_supply, `The maximum supply is set to ${this.max_total_supply}. You cannot mint more than the maximum supply.`);
        }
        return originalMethod.apply(this, args);
    };

    return descriptor;
}
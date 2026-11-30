export default class ComponentRegister {
    constructor() {
        return this;
    }

    public registerComponent<T extends CustomElementConstructor>(
        name: string,
        component: T,
        options?: ElementDefinitionOptions,
    ) {
        customElements.define(name, component, options);

        return this;
    }
}

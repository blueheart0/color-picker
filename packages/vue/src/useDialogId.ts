import * as Vue from "vue";

let fallbackId = 0;

export function useDialogId(prefix: string): Vue.Ref<string | undefined> {
  // Vue 3.4 has no useId export, so read it from the runtime namespace.
  const useId = Reflect.get(Vue, "useId") as (() => string) | undefined;
  if (typeof useId === "function") return Vue.ref(`${prefix}-${useId()}`);

  // Wait until after hydration to assign the client-only ID on Vue 3.4.
  const id = Vue.ref<string>();
  Vue.onMounted(() => {
    id.value = `${prefix}-${++fallbackId}`;
  });
  return id;
}

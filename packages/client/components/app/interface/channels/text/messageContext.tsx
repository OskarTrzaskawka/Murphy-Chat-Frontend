import { Message as MessageInterface } from "@murphy/lib";
import { MediaPickerProps } from "@murphy/ui/components/features/messaging/composition/picker/CompositionMediaPicker";
import { Accessor, createContext, JSX, useContext } from "solid-js";

interface MessageContextShape {
  message: MessageInterface;
  reactPicker: Accessor<MediaPickerProps | undefined>;
}

const messageContext = createContext<Partial<MessageContextShape>>({});

export function MessageContext(
  props: { children: JSX.Element } & MessageContextShape,
) {
  /* eslint-disable solid/reactivity */
  const contextShape = {
    message: props.message,
    reactPicker: props.reactPicker,
  };

  return (
    <messageContext.Provider value={contextShape}>
      {props.children}
    </messageContext.Provider>
  );
}

export const useMessage = () => useContext(messageContext);

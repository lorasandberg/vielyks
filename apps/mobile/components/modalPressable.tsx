import { ReactNode, useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Button, Modal, Portal } from "react-native-paper";

const style = StyleSheet.create({
  modal: {
    margin: 20,
    padding: 20,
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  modalView: {
    margin: 20,
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
  },
  modalWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    height: "100%",
    width: "100%",
    backgroundColor: "#f00",
    padding: 20,
  },
  buttonWrapper: {
    marginTop: 50,
  },
});

interface ModalButtonProps {
  modal: ReactNode;
  children: ReactNode;
  buttonMode?: "close" | "submitAndClose";
  onClose?: () => void;
  onSubmit?: () => boolean; // Close the modal if this returns true.
  submitLabel?: string;
  closeLabel?: string;
  onDismiss?: () => void;
  submitDisabled?: boolean;
  modalVisible?: boolean;
  onReset?: () => void;
}

export default function ModalPressable({
  modal,
  children,
  buttonMode = "close",
  onClose = () => {},
  onSubmit = () => true,
  onReset = () => {},
  submitLabel = "Submit",
  closeLabel = "Close",
  submitDisabled = false,
  modalVisible = true,
}: ModalButtonProps) {
  const [_modalVisible, setModalVisible] = useState<boolean>(false);

  useEffect(() => {
    if (!modalVisible) close();
  }, [modalVisible]);

  const close = () => {
    onClose();
    setModalVisible(false);
  };

  useEffect(() => {
    onReset();
  }, [_modalVisible]);

  const submit = () => {
    if (onSubmit()) close();
  };

  return (
    <>
      <Pressable onPress={() => setModalVisible(true)}>{children}</Pressable>

      <Portal>
        {_modalVisible && (
          <Modal visible={_modalVisible} onDismiss={close}>
            <ScrollView>
              <View
                style={style.modalView}
                key={_modalVisible ? "visible" : "hidden"}
              >
                <View>{modal}</View>
                <View style={style.buttonWrapper}>
                  {buttonMode == "submitAndClose" && (
                    <Button
                      mode={"contained-tonal"}
                      onPress={submit}
                      disabled={submitDisabled}
                    >
                      {submitLabel}
                    </Button>
                  )}
                  <Button onPress={close}>{closeLabel}</Button>
                </View>
              </View>
            </ScrollView>
          </Modal>
        )}
      </Portal>
    </>
  );
}

import React, { useCallback, useState } from "react";
import type { ModalProps } from "@mantine/core";
import { Modal, Group, Button, Stack, Tabs, Paper, Text, CopyButton } from "@mantine/core";
import Editor from "@monaco-editor/react";
import { event as gaEvent } from "nextjs-google-analytics";
import toast from "react-hot-toast";
import { FiCopy, FiCheck } from "react-icons/fi";
import useConfig from "../../../store/useConfig";
import useFile from "../../../store/useFile";

const getCopyContent = (contents: string): { formatted: string; minified: string } => {
  try {
    const parsed = JSON.parse(contents);
    const formatted = JSON.stringify(parsed, null, 2);
    const minified = JSON.stringify(parsed);

    return {
      formatted,
      minified,
    };
  } catch {
    return {
      formatted: contents,
      minified: contents,
    };
  }
};

export const CopyModal = ({ opened, onClose }: ModalProps) => {
  const [activeTab, setActiveTab] = useState<string | null>("formatted");
  const getContents = useFile(state => state.getContents);
  const darkmodeEnabled = useConfig(state => (state.darkmodeEnabled ? "vs-dark" : "light"));

  const content = React.useMemo(() => {
    return getCopyContent(getContents());
  }, [getContents]);

  const handleCopy = useCallback(
    async (text: string, format: string) => {
      try {
        toast.loading("Copying...", { id: "toastCopy" });

        await navigator.clipboard.writeText(text);

        toast.success(`${format} copied to clipboard!`, { id: "toastCopy" });
        gaEvent("copy_json", { label: format });

        setTimeout(() => {
          onClose();
        }, 1500);
      } catch (error) {
        if (error instanceof Error && error.name === "NotAllowedError") {
          toast.error(
            "Clipboard write permission denied. Please allow clipboard access in your browser settings.",
            { id: "toastCopy" }
          );
        } else {
          toast.error("Failed to copy to clipboard", { id: "toastCopy" });
        }
      }
    },
    [onClose]
  );

  return (
    <Modal
      title="Copy JSON"
      opened={opened}
      onClose={onClose}
      centered
      size="lg"
    >
      <Stack gap="md">
        <Tabs value={activeTab} onChange={setActiveTab}>
          <Tabs.List>
            <Tabs.Tab value="formatted">Formatted</Tabs.Tab>
            <Tabs.Tab value="minified">Minified</Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="formatted" pt="md">
            <Stack gap="md">
              <Text fz="sm" c="dimmed">
                Pretty-printed JSON with indentation
              </Text>
              <Paper withBorder radius="sm" style={{ overflow: "hidden" }}>
                <Editor
                  value={content.formatted}
                  theme={darkmodeEnabled}
                  language="json"
                  height={300}
                  options={{
                    readOnly: true,
                    formatOnPaste: false,
                    tabSize: 2,
                    scrollBeyondLastLine: false,
                    stickyScroll: { enabled: false },
                    minimap: { enabled: false },
                    wordWrap: "on",
                  }}
                />
              </Paper>
              <Button
                leftSection={<FiCopy size={16} />}
                onClick={() => handleCopy(content.formatted, "Formatted JSON")}
                fullWidth
              >
                Copy Formatted
              </Button>
            </Stack>
          </Tabs.Panel>

          <Tabs.Panel value="minified" pt="md">
            <Stack gap="md">
              <Text fz="sm" c="dimmed">
                Minified JSON (single line)
              </Text>
              <Paper withBorder radius="sm" style={{ overflow: "hidden" }}>
                <Editor
                  value={content.minified}
                  theme={darkmodeEnabled}
                  language="json"
                  height={300}
                  options={{
                    readOnly: true,
                    formatOnPaste: false,
                    tabSize: 2,
                    scrollBeyondLastLine: false,
                    stickyScroll: { enabled: false },
                    minimap: { enabled: false },
                    wordWrap: "on",
                  }}
                />
              </Paper>
              <Button
                leftSection={<FiCopy size={16} />}
                onClick={() => handleCopy(content.minified, "Minified JSON")}
                fullWidth
              >
                Copy Minified
              </Button>
            </Stack>
          </Tabs.Panel>
        </Tabs>

        <Group justify="flex-end" mt="md">
          <Button variant="default" onClick={onClose}>
            Close
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
};
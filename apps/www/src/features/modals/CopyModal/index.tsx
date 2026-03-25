import React, { useCallback } from "react";
import type { ModalProps } from "@mantine/core";
import { Modal, Group, Button, Stack, Tabs, CopyButton } from "@mantine/core";
import { event as gaEvent } from "nextjs-google-analytics";
import toast from "react-hot-toast";
import { FiCopy, FiCheck } from "react-icons/fi";
import type { FileFormat } from "../../../enums/file.enum";
import useFile from "../../../store/useFile";

interface CopyModalContent {
    json: string;
    formatted: string;
    minified: string;
}

const getCopyContent = (contents: string, format: FileFormat): CopyModalContent => {
    const json = contents;
    const formatted = json;
    const minified = format === "json"
        ? JSON.stringify(JSON.parse(json))
        : json;

    return {
        json,
        formatted,
        minified,
    };
};

const handleCopySuccess = (format: string) => {
    toast.success(`${format} copied to clipboard!`);
    gaEvent("copy_json", { label: format });
};

export const CopyModal = ({ opened, onClose }: ModalProps) => {
    const [activeTab, setActiveTab] = React.useState<string | null>("formatted");
    const getContents = useFile(state => state.getContents);
    const getFormat = useFile(state => state.getFormat);

    const content = React.useMemo(() => {
        try {
            return getCopyContent(getContents(), getFormat());
        } catch {
            return {
                json: getContents(),
                formatted: getContents(),
                minified: getContents(),
            };
        }
    }, [getContents, getFormat]);

    const handleModalClose = useCallback(() => {
        onClose();
    }, [onClose]);

    return (
        <Modal
            title="Copy JSON"
            opened={opened}
            onClose={handleModalClose}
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
                        <div
                            style={{
                                backgroundColor: "var(--mantine-color-gray-1)",
                                padding: "12px",
                                borderRadius: "8px",
                                maxHeight: "400px",
                                overflow: "auto",
                                fontFamily: "monospace",
                                fontSize: "12px",
                                whiteSpace: "pre-wrap",
                                wordBreak: "break-word",
                                marginBottom: "12px",
                            }}
                        >
                            {content.formatted}
                        </div>
                        <CopyButton value={content.formatted}>
                            {({ copied }) => (
                                <Button
                                    color={copied ? "teal" : "blue"}
                                    leftSection={copied ? <FiCheck size={16} /> : <FiCopy size={16} />}
                                    radius="md"
                                    style={{ width: "100%" }}
                                    onClick={() => {
                                        if (!copied) {
                                            handleCopySuccess("Formatted JSON");
                                        }
                                    }}
                                >
                                    {copied ? "Copied!" : "Copy Formatted"}
                                </Button>
                            )}
                        </CopyButton>
                    </Tabs.Panel>

                    <Tabs.Panel value="minified" pt="md">
                        <div
                            style={{
                                backgroundColor: "var(--mantine-color-gray-1)",
                                padding: "12px",
                                borderRadius: "8px",
                                maxHeight: "400px",
                                overflow: "auto",
                                fontFamily: "monospace",
                                fontSize: "12px",
                                whiteSpace: "pre-wrap",
                                wordBreak: "break-word",
                                marginBottom: "12px",
                            }}
                        >
                            {content.minified}
                        </div>
                        <CopyButton value={content.minified}>
                            {({ copied }) => (
                                <Button
                                    color={copied ? "teal" : "blue"}
                                    leftSection={copied ? <FiCheck size={16} /> : <FiCopy size={16} />}
                                    radius="md"
                                    style={{ width: "100%" }}
                                    onClick={() => {
                                        if (!copied) {
                                            handleCopySuccess("Minified JSON");
                                        }
                                    }}
                                >
                                    {copied ? "Copied!" : "Copy Minified"}
                                </Button>
                            )}
                        </CopyButton>
                    </Tabs.Panel>
                </Tabs>

                <Group justify="flex-end">
                    <Button variant="default" onClick={handleModalClose}>
                        Close
                    </Button>
                </Group>
            </Stack>
        </Modal>
    );
};

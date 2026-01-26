"use client";

import { useState, useEffect } from "react";
import styled from "styled-components";
import { useDashboardStore } from "@/store/useDashboardStore";
import { useThemeStore } from "@/store/useThemeStore";
import WidgetRenderer from "./WidgetRenderer";
import AddWidgetModal from "../modals/AddWidgetModal";

const Container = styled.div`
  padding: 24px;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
  align-items: center;
`;

const Btn = styled.button`
  padding: 8px 12px;
  border-radius: 8px;
  background: ${({ theme }) => theme.primary};
  color: white;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: opacity 0.2s;

  &:hover {
    opacity: 0.9;
  }
`;

const HeaderContent = styled.div`
  display: flex;
  flex-direction: column;
`;

const Title = styled.h2`
  font-size: 24px;
  font-weight: 700;
  margin: 0;
  color: ${({ theme }) => theme.text};
`;

const Subtitle = styled.p`
  font-size: 14px;
  color: #94a3b8;
  margin: 4px 0 0;
`;

const AddPlaceholder = styled.div`
  border: 2px dashed #334155;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100%;
  cursor: pointer;
  transition: all 0.2s;
  padding: 24px;
  text-align: center;

  &:hover {
    border-color: ${({ theme }) => theme.primary};
    background: rgba(255, 255, 255, 0.02);
  }
`;

const PlusIcon = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #334155;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
  color: #94a3b8;
  font-size: 24px;
`;

const PlaceholderText = styled.h4`
  margin: 0;
  font-size: 16px;
  color: #e2e8f0;
`;

const PlaceholderSub = styled.p`
  margin: 4px 0 0;
  font-size: 12px;
  color: #64748b;
`;

const FlexGrid = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-top: 20px;
`;

const WidgetItem = styled.div<{ $type: string }>`
  flex: ${({ $type }) => ($type === 'card' ? '0 0 calc(25% - 15px)' : '1 0 100%')};
  min-width: 300px;
  min-height: ${({ $type }) => ($type === 'card' ? '200px' : '450px')};
  
  @media (max-width: 1200px) {
    flex: 0 0 calc(50% - 10px);
  }
  
  @media (max-width: 768px) {
    flex: 0 0 100%;
  }
`;

const PlaceholderItem = styled(WidgetItem)`
  min-height: 200px;
`;

export default function DashboardGrid() {
  const mode = useThemeStore((s) => s.mode);
  const { widgets, convertWidgets, setWidgets } = useDashboardStore();
  const toggleTheme = useThemeStore((s) => s.toggle);
  const [open, setOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<"card" | "table" | "chart">("card");
  const [editingWidget, setEditingWidget] = useState<any>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const openModal = (type: "card" | "table" | "chart" = "card") => {
    setEditingWidget(null);
    setSelectedType(type);
    setModalOpen(true);
  };

  const handleEdit = (widget: any) => {
    setEditingWidget(widget);
    setModalOpen(true);
  };

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(widgets, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "finboard-config.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const config = JSON.parse(event.target?.result as string);
        if (Array.isArray(config)) {
          setWidgets(config);
          alert("✓ Configuration imported successfully!");
        } else {
          throw new Error("Invalid format");
        }
      } catch (err) {
        alert("✗ Failed to import configuration. Please use a valid JSON file.");
      }
    };
    reader.readAsText(file);
    e.target.value = ""; // Reset input
  };

  return (
    <Container>
      <Header>
        <HeaderContent>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Title>Finance Dashboard</Title>
          </div>
          <Subtitle>
            {mounted ? (
              <>
                {widgets.length} active widget{widgets.length !== 1 ? 's' : ''} · Real-time data
              </>
            ) : (
              'Loading dashboard...'
            )}
          </Subtitle>
        </HeaderContent>

        <div style={{ display: 'flex', gap: '8px' }}>
          <Btn onClick={handleExport} title="Export Config to JSON" style={{ opacity: 0.8 }}>
            Export
          </Btn>

          <label style={{ cursor: 'pointer' }}>
            <Btn as="span" style={{ display: 'inline-block', opacity: 0.8 }}>Import</Btn>
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              style={{ display: 'none' }}
            />
          </label>

          <Btn onClick={toggleTheme}>Toggle Theme</Btn>

          <div style={{ position: 'relative' }}>
            <Btn onClick={() => setOpen(!open)}>
              Convert Layout ▼
            </Btn>
            {open && (
              <div style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                marginTop: '8px',
                background: mode === 'dark' ? '#1f2937' : '#ffffff',
                border: `1px solid ${mode === 'dark' ? '#374151' : '#e2e8f0'}`,
                borderRadius: '8px',
                display: 'flex',
                flexDirection: 'column',
                minWidth: '150px',
                zIndex: 10,
                overflow: 'hidden',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
              }}>
                {[
                  { label: 'To Cards', value: 'card' },
                  { label: 'To Tables', value: 'table' },
                  { label: 'To Charts', value: 'chart' }
                ].map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => {
                      convertWidgets(opt.value as any);
                      setOpen(false);
                    }}
                    style={{
                      padding: '10px 16px',
                      textAlign: 'left',
                      background: 'transparent',
                      border: 'none',
                      color: mode === 'dark' ? '#e2e8f0' : '#0f172a',
                      cursor: 'pointer',
                      fontSize: '14px',
                      transition: 'background 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <Btn onClick={() => openModal('card')}>
            + Add Widget
          </Btn>
        </div>
      </Header>

      {mounted && (
        <FlexGrid>
          {widgets.map((w) => (
            <WidgetItem key={w.id} $type={w.type}>
              <WidgetRenderer widget={w} onEdit={() => handleEdit(w)} />
            </WidgetItem>
          ))}

          <PlaceholderItem $type="card">
            <AddPlaceholder onClick={() => openModal('card')}>
              <PlusIcon>+</PlusIcon>
              <PlaceholderText>Add Widget</PlaceholderText>
              <PlaceholderSub>Connect to a finance API and create a custom widget</PlaceholderSub>
            </AddPlaceholder>
          </PlaceholderItem>
        </FlexGrid>
      )}

      {modalOpen && (
        <AddWidgetModal
          onClose={() => setModalOpen(false)}
          initialType={selectedType}
          widget={editingWidget}
        />
      )}
    </Container>
  );
}

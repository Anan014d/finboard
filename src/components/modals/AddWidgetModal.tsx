"use client";

import styled from "styled-components";
import { useState, useMemo, useEffect } from "react";
import { useDashboardStore } from "@/store/useDashboardStore";
import { Widget } from "@/types/widget";
import { v4 as uuid } from "uuid";
import { getValueByPath } from "@/lib/jsonPath";

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.75);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 50;
`;

const Modal = styled.div`
  background: #0f172a;
  padding: 0;
  width: 550px;
  max-height: 90vh;
  border-radius: 12px;
  border: 1px solid #1e293b;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #1e293b;
`;

const ModalTitle = styled.h2`
  font-size: 16px;
  font-weight: 600;
  color: #f8fafc;
  margin: 0;
`;

const CloseBtn = styled.button`
  background: transparent;
  color: #64748b;
  padding: 4px;
  cursor: pointer;
  border: none;
  font-size: 20px;
  &:hover { color: #f8fafc; }
`;

const ModalBody = styled.div`
  padding: 20px;
  overflow-y: auto;
  flex: 1;
`;

const Section = styled.div`
  margin-bottom: 20px;
`;

const Label = styled.label`
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: #94a3b8;
  margin-bottom: 6px;
`;

const Input = styled.input`
  width: 100%;
  padding: 10px 12px;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 6px;
  color: #f8fafc;
  font-size: 14px;
  outline: none;
  
  &:focus {
    border-color: #3b82f6;
    background: #0f172a;
  }
`;

const InputGroup = styled.div`
  display: flex;
  gap: 8px;
`;

const TestBtn = styled.button`
  padding: 0 16px;
  background: #10b981;
  color: white;
  font-weight: 500;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  white-space: nowrap;

  &:hover { background: #059669; }
`;

const StatusBanner = styled.div<{ $success: boolean }>`
  margin-top: 8px;
  padding: 8px 12px;
  border-radius: 6px;
  background: ${({ $success }) => ($success ? "rgba(16, 185, 129, 0.15)" : "rgba(239, 68, 68, 0.15)")};
  border: 1px solid ${({ $success }) => ($success ? "rgba(16, 185, 129, 0.3)" : "rgba(239, 68, 68, 0.3)")};
  color: ${({ $success }) => ($success ? "#34d399" : "#f87171")};
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ToggleGroup = styled.div`
  display: flex;
  gap: 8px;
`;

const ToggleBtn = styled.button<{ $active: boolean }>`
  flex: 1;
  padding: 8px;
  background: ${({ $active }) => ($active ? "rgba(16, 185, 129, 0.15)" : "#1e293b")};
  border: 1px solid ${({ $active }) => ($active ? "#10b981" : "#334155")};
  color: ${({ $active }) => ($active ? "#34d399" : "#94a3b8")};
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;

  &:hover {
    border-color: #10b981;
  }
`;

const FieldList = styled.div`
  background: #0f172a;
  border: 1px solid #1e293b;
  border-radius: 8px;
  max-height: 250px;
  overflow-y: auto;
  margin-top: 12px;
`;

const FieldItem = styled.div`
  padding: 12px 16px;
  border-bottom: 1px solid #1e293b;
  background: #1e293b;
  margin-bottom: 4px;
  border-radius: 6px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  transition: all 0.2s;
  
  &:hover { 
    background: #334155;
    transform: translateX(4px);
  }
`;

const CheckboxGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
`;

const Checkbox = styled.input`
  width: 16px;
  height: 16px;
  cursor: pointer;
`;

const FilterLabel = styled.label`
  font-size: 13px;
  color: #94a3b8;
  cursor: pointer;
`;

const AddBtn = styled.button`
  color: #94a3b8;
  background: transparent;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  cursor: pointer;
  font-size: 20px;
  
  &:hover { color: #10b981; }
`;

const SelectedItem = styled.div`
  display: flex;
  flex-direction: column;
  background: rgba(255,255,255,0.03);
  padding: 8px 12px;
  border-radius: 6px;
  margin-bottom: 6px;
  position: relative;
`;

const RemoveBtn = styled.button`
  position: absolute;
  top: 8px;
  right: 8px;
  background: transparent;
  color: #ef4444;
  border: none;
  cursor: pointer;
  font-size: 16px;
`;

const ModalFooter = styled.div`
  padding: 16px 20px;
  border-top: 1px solid #1e293b;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
`;

const CancelBtn = styled.button`
  background: transparent;
  color: #94a3b8;
  font-size: 14px;
  font-weight: 500;
  border: none;
  cursor: pointer;
  padding: 8px 16px;
  &:hover { color: #f8fafc; }
`;

const CreateBtn = styled.button`
  background: #10b981;
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  border: none;
  border-radius: 6px;
  padding: 8px 24px;
  cursor: pointer;
  &:hover { background: #059669; }
`;

const Select = styled.select`
  background: #1e293b;
  border: 1px solid #334155;
  color: #f8fafc;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  outline: none;
`;

// Helper to flatten nested JSON
const flattenKeys = (obj: any, prefix = ''): { key: string; value: any; type: string }[] => {
  let fields: any[] = [];

  if (obj === null || obj === undefined) return fields;

  if (Array.isArray(obj)) {
    // For arrays, we sample the first item to get the structure
    if (obj.length > 0) {
      return flattenKeys(obj[0], prefix);
    }
    return fields;
  }

  if (typeof obj === 'object') {
    Object.keys(obj).forEach((k) => {
      const val = obj[k];
      const path = prefix ? `${prefix}.${k}` : k;

      if (val !== null && typeof val === 'object') {
        if (Array.isArray(val)) {
          // It's an array - we add it as a path but also try to see if it's an array of objects
          fields.push({
            key: path,
            value: `[Array(${val.length})]`,
            type: 'object' // Styled as an array/object in UI
          });
          // Don't recurse deep into arrays here to avoid path explosion
        } else {
          // Recurse into object
          fields = fields.concat(flattenKeys(val, path));
        }
      } else {
        // Primitive
        fields.push({
          key: path,
          value: String(val).substring(0, 50),
          type: typeof val
        });
      }
    });
  }
  return fields;
};

import { WidgetField } from "@/types/widget";

export default function AddWidgetModal({ onClose, initialType = "card", widget }: { onClose: () => void, initialType?: "card" | "table" | "chart", widget?: Widget }) {
  const { addWidget, updateWidget } = useDashboardStore();
  const [title, setTitle] = useState(widget ? widget.title : "Bitcoin");
  const [description, setDescription] = useState(widget ? (widget.description || "") : "");
  const [apiUrl, setApiUrl] = useState(widget ? widget.apiUrl : "https://api.coincap.io/v2/assets/bitcoin");
  const [refresh, setRefresh] = useState(widget ? widget.refreshInterval : 30);
  const [type, setType] = useState<"card" | "table" | "chart">(widget ? widget.type : initialType);

  const [status, setStatus] = useState<"idle" | "testing" | "success" | "error">(widget ? "success" : "idle");
  const [apiData, setApiData] = useState<any>(null);
  const [availableFields, setAvailableFields] = useState<{ key: string; value: any; type: string; isArray?: boolean }[]>([]);
  const [fieldSearch, setFieldSearch] = useState("");
  const [showArraysOnly, setShowArraysOnly] = useState(false);
  const [tableRoot, setTableRoot] = useState<string | null>(null);

  // Normalize fields to WidgetField objects
  const initialFields = useMemo(() => {
    if (!widget) return [];
    return widget.fields.map(f => typeof f === 'string' ? { path: f, label: f.split('.').pop() || '', format: 'string' as const } : f);
  }, [widget]);

  const [selectedFields, setSelectedFields] = useState<WidgetField[]>(initialFields);

  const testApi = async () => {
    try {
      setStatus("testing");
      setTableRoot(null);
      const res = await fetch(`/api/proxy?url=${encodeURIComponent(apiUrl)}`);
      if (!res.ok) throw new Error();
      const json = await res.json();

      const flattened = flattenKeys(json);
      // Mark arrays explicitly
      const marked = flattened.map(f => ({
        ...f,
        isArray: f.value.toString().startsWith('[Array')
      }));

      setAvailableFields(marked);
      setApiData(json);
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  useEffect(() => {
    if (widget) testApi();
  }, []);

  const handleAddField = (raw: { key: string; value: any; type: string; isArray?: boolean }) => {
    if ((type === 'table' || type === 'chart') && raw.isArray) {
      // If clicking an array in Table/Chart mode, explore it
      setTableRoot(raw.key);
      setFieldSearch("");
      return;
    }

    if (selectedFields.find(f => f.path === raw.key)) return;

    // For charts, ensure we don't add non-numeric fields
    if (type === 'chart') {
      const isNumeric = raw.type === 'number' || !isNaN(Number(raw.value));
      if (!isNumeric) {
        alert("Charts require numeric fields for visualization.");
        return;
      }
    }

    const newField: WidgetField = {
      path: raw.key,
      label: raw.key.split('.').pop() || raw.key,
      format: (raw.type === 'number' || !isNaN(Number(raw.value))) ? 'number' : 'string'
    };
    setSelectedFields([...selectedFields, newField]);
  };

  const updateField = (index: number, updates: Partial<WidgetField>) => {
    const updated = [...selectedFields];
    updated[index] = { ...updated[index], ...updates };
    setSelectedFields(updated);
  };

  const handleSave = () => {
    const widgetData = {
      title,
      description,
      apiUrl,
      refreshInterval: refresh,
      type,
      fields: selectedFields,
    };

    if (widget) {
      updateWidget(widget.id, widgetData);
    } else {
      const newWidget: Widget = {
        ...widgetData,
        id: uuid(),
        layout: {
          x: 0,
          y: Infinity,
          w: type === 'card' ? 3 : 12,
          h: type === 'card' ? 2 : 4
        },
      };
      addWidget(newWidget);
    }
    onClose();
  };

  // Advanced Filtering for Table/Chart Workflow
  const getDisplayFields = () => {
    if (type === 'card') return availableFields;

    if (tableRoot) {
      // Show fields INSIDE the selected array
      const rootData = getValueByPath(apiData, tableRoot);
      const item = Array.isArray(rootData) ? rootData[0] : null;
      if (!item) return [];

      const fields = flattenKeys(item).map(f => ({
        ...f,
        key: f.key, // Relative path
        isArray: false
      }));

      // For charts, only show numeric fields from the array
      if (type === 'chart') {
        return fields.filter(f => f.type === 'number' || !isNaN(Number(f.value)));
      }
      return fields;
    }

    return availableFields;
  };

  const filteredFields = getDisplayFields().filter(f => {
    const matchesSearch = f.key.toLowerCase().includes(fieldSearch.toLowerCase());
    if ((type === 'table' || type === 'chart') && showArraysOnly && !tableRoot) {
      return matchesSearch && f.isArray;
    }
    return matchesSearch;
  });

  return (
    <Overlay>
      <Modal>
        <ModalHeader>
          <ModalTitle>{widget ? 'Edit Widget' : 'Add New Widget'}</ModalTitle>
          <CloseBtn onClick={onClose}>×</CloseBtn>
        </ModalHeader>

        <ModalBody>
          <Section>
            <Label>Widget Name</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Bitcoin Price"
            />
          </Section>

          <Section>
            <Label>Description (Optional)</Label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Real-time BTC tracking from CoinCap"
            />
          </Section>

          <Section>
            <Label>API URL</Label>
            <InputGroup>
              <Input
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                placeholder="https://api.example.com/data"
              />
              <TestBtn onClick={testApi}>
                {status === 'testing' ? 'Testing...' : '↻ Test'}
              </TestBtn>
            </InputGroup>
            {status === 'success' && (
              <StatusBanner $success={true}>
                <span>👁 API connection successful! {Object.keys(apiData || {}).length} top-level fields found.</span>
              </StatusBanner>
            )}
            {status === 'error' && (
              <StatusBanner $success={false}>
                <span>⚠ Connection failed. Check URL or API Key.</span>
              </StatusBanner>
            )}
          </Section>

          <Section>
            <Label>Refresh Interval (seconds)</Label>
            <Input
              type="number"
              value={refresh}
              onChange={(e) => setRefresh(Number(e.target.value))}
            />
          </Section>

          <Section>
            <Label style={{ color: '#f8fafc', fontSize: '15px', marginBottom: '12px', fontWeight: 600 }}>Select Fields to Display</Label>
            <Label>Display Mode</Label>
            <ToggleGroup>
              <ToggleBtn $active={type === 'card'} onClick={() => setType('card')}>⊞ Card</ToggleBtn>
              <ToggleBtn $active={type === 'table'} onClick={() => setType('table')}>▦ Table</ToggleBtn>
              <ToggleBtn $active={type === 'chart'} onClick={() => setType('chart')}>📊 Chart</ToggleBtn>
            </ToggleGroup>
          </Section>

          {status === 'success' && (
            <>
              <Section style={{ borderTop: '1px solid #1e293b', paddingTop: '20px' }}>
                <Label>Search Fields</Label>
                <Input
                  placeholder="Search for fields..."
                  value={fieldSearch}
                  onChange={(e) => setFieldSearch(e.target.value)}
                />
                <CheckboxGroup>
                  <Checkbox
                    type="checkbox"
                    id="showArrays"
                    checked={showArraysOnly}
                    onChange={(e) => setShowArraysOnly(e.target.checked)}
                  />
                  <FilterLabel htmlFor="showArrays">Show arrays only (for table view)</FilterLabel>
                </CheckboxGroup>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', marginBottom: '8px' }}>
                  <Label style={{ margin: 0 }}>
                    {tableRoot ? `Fields in [${tableRoot.split('.').pop()}]` : 'Available Fields'}
                  </Label>
                  {tableRoot && (
                    <button
                      onClick={() => setTableRoot(null)}
                      style={{ background: '#334155', border: 'none', color: '#f8fafc', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', cursor: 'pointer' }}
                    >← Back to top-level</button>
                  )}
                </div>
                <FieldList>
                  {filteredFields.map((f) => (
                    <FieldItem key={f.key}>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ color: '#f8fafc', fontWeight: 600, fontSize: '14px' }}>{f.key}</span>
                        <span style={{ color: '#64748b', fontSize: '12px' }}>{f.type} | {f.value}</span>
                      </div>
                      <AddBtn onClick={() => handleAddField(f)}>
                        {type === 'table' && f.isArray ? '👁' : '+'}
                      </AddBtn>
                    </FieldItem>
                  ))}
                  {filteredFields.length === 0 && (
                    <div style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>No fields matching criteria</div>
                  )}
                </FieldList>
              </Section>

              <Section>
                <Label>Selected Fields</Label>
                {selectedFields.length === 0 && (
                  <div style={{ padding: '20px', textAlign: 'center', color: '#64748b', fontSize: '13px', background: 'rgba(255,255,255,0.03)', borderRadius: '6px' }}>
                    No fields selected yet
                  </div>
                )}
                {selectedFields.map((field, idx) => (
                  <SelectedItem key={field.path}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>{field.path}</span>
                      <button
                        onClick={() => setSelectedFields(selectedFields.filter(s => s.path !== field.path))}
                        style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '18px' }}
                      >×</button>
                    </div>
                    <Input
                      value={field.label}
                      onChange={(e) => updateField(idx, { label: e.target.value })}
                      placeholder="Label"
                      style={{ padding: '10px', fontSize: '14px', color: '#f8fafc' }}
                    />
                  </SelectedItem>
                ))}
              </Section>
            </>
          )}
        </ModalBody>

        <ModalFooter>
          <CancelBtn onClick={onClose}>Cancel</CancelBtn>
          <CreateBtn onClick={handleSave}>
            {widget ? 'Update Widget' : 'Add Widget'}
          </CreateBtn>
        </ModalFooter>
      </Modal>
    </Overlay>
  );
}

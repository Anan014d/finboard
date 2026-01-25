"use client";

import styled from "styled-components";

const Node = styled.div`
  padding-left: 12px;
  margin-top: 4px;
  cursor: pointer;
  font-size: 14px;
`;

export default function JsonExplorer({
  data,
  path = "",
  onSelect,
}: {
  data: any;
  path?: string;
  onSelect: (path: string) => void;
}) {
  if (typeof data !== "object" || data === null) {
    return (
      <Node onClick={() => onSelect(path)}>
        <strong>{path}</strong> : {String(data)}
      </Node>
    );
  }

  return (
    <>
      {Object.entries(data).map(([key, value]) => {
        const currentPath = path ? `${path}.${key}` : key;

        return (
          <div key={currentPath}>
            <Node>{key}</Node>
            <JsonExplorer data={value} path={currentPath} onSelect={onSelect} />
          </div>
        );
      })}
    </>
  );
}

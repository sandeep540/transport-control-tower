import { Card, Title } from "@tremor/react";

export default function BlankPage({ title }) {
  return (
    <div className="space-y-4">
      <Title>{title}</Title>
      <Card className="min-h-80" />
    </div>
  );
}

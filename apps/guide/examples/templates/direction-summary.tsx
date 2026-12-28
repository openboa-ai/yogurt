import { Button, Card, Icon, Inline, Stack, Text } from "@openboa/yogurt";
import type { ReactNode } from "react";

export function DirectionSummary({
  title,
  detail,
  value,
  editLabel,
  onEdit,
  children,
}: {
  title: string;
  detail: string;
  value: string;
  editLabel: string;
  onEdit?: (() => void) | undefined;
  children?: ReactNode;
}) {
  return (
    <Card>
      <Stack>
        <Inline justify="between" align="baseline">
          <Text variant="label">{title}</Text>
          <Text variant="meta">{detail}</Text>
        </Inline>
        {onEdit ? (
          <Button emphasis="quiet" aria-label={`Edit ${editLabel}. ${value}`} onClick={onEdit}>
            <span>{value}</span>
            <Icon name="edit" size={16} />
          </Button>
        ) : (
          <Text>{value}</Text>
        )}
        {children}
      </Stack>
    </Card>
  );
}

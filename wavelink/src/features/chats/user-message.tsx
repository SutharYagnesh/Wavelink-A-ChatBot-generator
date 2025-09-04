export const UserMessage = ({ message }: { message: string }) => {
  return (
    <div className="flex items-start justify-end gap-3">
      <div className="flex-1 space-y-2 overflow-hidden px-1">
        <div className="bg-primary text-primary-foreground ml-auto max-w-md rounded-2xl px-4 py-2">
          {message}
        </div>
      </div>
      <div className="bg-background flex h-8 w-8 shrink-0 items-center justify-center rounded-md border shadow select-none">
        <div className="h-4 w-4 rounded-full bg-gradient-to-r from-green-500 to-blue-500" />
      </div>
    </div>
  );
};

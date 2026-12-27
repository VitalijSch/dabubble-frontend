export function LoadError({ message }: { message: string }) {
  return (
    <p role="alert" className="text-error">
      {message}
    </p>
  );
}

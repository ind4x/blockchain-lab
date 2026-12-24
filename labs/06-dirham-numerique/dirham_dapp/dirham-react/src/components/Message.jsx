// Message : ce que la page attend, ce qui est confirmé ou refusé.
export default function Message({ message }) {
  if (!message) return null;
  return (
    <p id="message" className={"message " + message.type}>
      {message.texte}
    </p>
  );
}

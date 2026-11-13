// Barre de message : le résultat de la dernière action.
export default function Message({ message }) {
  if (!message) return null;
  return (
    <p id="message" className={`message ${message.type}`}>
      {message.texte}
    </p>
  );
}

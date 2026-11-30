import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

function SharePage() {
  const { shareId } = useParams();
  const [thread, setThread] = useState(null);

  useEffect(() => {
    fetch(`http://localhost:8080/api/thread/public/${shareId}`)
      .then(res => res.json())
      .then(data => setThread(data));
  }, [shareId]);

  if (!thread) return <div>Loading...</div>;

  return (
    <div>
      <h2>{thread.title}</h2>
      {thread.messages.map((msg, i) => (
        <div key={i}>
          <strong>{msg.role}</strong>: {msg.content}
        </div>
      ))}
    </div>
  );
}

export default SharePage;

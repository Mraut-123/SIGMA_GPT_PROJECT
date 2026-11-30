import "./Sidebar.css";
import { useContext, useEffect } from "react";
import { MyContext } from "./MyContext.jsx";
import {v1 as uuidv1} from "uuid";

function Sidebar() {
    
    
    const {
        allThreads,
        setAllThreads,
        currentThreadId,
        setCurrentThreadId,
        setNewChat,
        setPrompt,
        setReply,
        setPrevChats
    } = useContext(MyContext);
    
   const getAllThreads = async () => {
    try {
        const response = await fetch("http://localhost:8080/api/thread", {
            headers: {
                Authorization: `Bearer ${localStorage.getItem("token")}`
            }
        });
const data = await response.json();

const threadsArray = Array.isArray(data)
    ? data
    : data.threads || [];

const filteredData = threadsArray.map(thread => ({
    threadId: thread.threadId,
    title: thread.title
}));

setAllThreads(filteredData);

        
    } catch(err) {
        console.log(err);
    }
};
 
    useEffect(() => {
    getAllThreads();
}, [currentThreadId]);


    const createNewChat = () => {
    const newThread = uuidv1();

    setNewChat(true);
    setPrompt("");
    setReply(null);
    setCurrentThreadId(newThread);
    localStorage.setItem("currentThread", newThread);
    setPrevChats([]);
}

    const changeThread = async (newThreadId) => {

    setCurrentThreadId(newThreadId);
    localStorage.setItem("currentThread", newThreadId);

    try {
        const response = await fetch(
            `http://localhost:8080/api/thread/${newThreadId}`,
            {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            }
        );

        const res = await response.json();

        setPrevChats(res.messages || []);
        setNewChat(false);
        setReply(null);

    } catch(err) {
        console.log(err);
    }
};


const deleteThread = async (threadId) => {
    try {
        await fetch(
            `http://localhost:8080/api/thread/${threadId}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            }
        );

        setAllThreads(prev =>
            prev.filter(thread => thread.threadId !== threadId)
        );

        if(threadId === currentThreadId) {
            createNewChat();
        }

    } catch(err) {
        console.log(err);
    }
};

    const renameThread = async (threadId) => {
    const newTitle = prompt("Enter new title:");
    if (!newTitle) return;

    try {
        await fetch(`http://localhost:8080/api/thread/${threadId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json",
                 Authorization: `Bearer ${localStorage.getItem("token")}`
             },
            body: JSON.stringify({ title: newTitle })
        });

        setAllThreads(prev =>
            prev.map(thread =>
                thread.threadId === threadId
                    ? { ...thread, title: newTitle }
                    : thread
            )
        );
    } catch (err) {
        console.log(err);
    }
};

    return (
        <section className="sidebar">
            <button onClick={createNewChat}>
                <i className="fa-solid fa-atom"></i>
                <img src="src/assets/conversation_12381422.png" alt="gpt logo" className="logo"></img>
                <span><i className="fa-solid fa-pen-to-square"></i></span>
            </button>



            <ul className="history">
                {
                    allThreads?.map((thread, idx) => (
                        <li
   key={thread.threadId}
   onClick={() => changeThread(thread.threadId)}
   className={thread.threadId === currentThreadId ? "highlighted" : ""}
>
   {thread.title}

   {/* ✅ Rename Icon */}
   <i
      className="fa-solid fa-pen"
      onClick={(e) => {
         e.stopPropagation();
         renameThread(thread.threadId);
      }}
   ></i>

   {/* ✅ Delete Icon */}
   <i
      className="fa-solid fa-trash"
      onClick={(e) => {
         e.stopPropagation();
         deleteThread(thread.threadId);
      }}
   ></i>
</li>
                    ))
                }
            </ul>
 
        </section>
    )
}

export default Sidebar;
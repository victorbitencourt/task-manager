import { ChangeEvent, FormEvent, useState } from "react";
import { useSession } from "next-auth/react";
import { GetServerSideProps } from "next";
import styles from "./styles.module.css";
import Head from "next/head";

import { db } from "../../services/firebase";
import {
  doc,
  collection,
  query,
  where,
  getDoc,
  addDoc,
  getDocs,
  deleteDoc,
} from "firebase/firestore";

import { Textarea } from "../../components/textarea/index";
import { Span } from "next/dist/trace";
import { FaTrash } from "react-icons/fa";

interface TaskProps {
  allComments: CommentProps[];
  item: {
    task: string;
    public: boolean;
    created: string;
    user: string;
    taskId: string;
  };
}
interface CommentProps {
  id: string;
  comment: string;
  taskId: string;
  user: string;
  name: string;
}

export default function Task({ item, allComments }: TaskProps) {
  const { data: session } = useSession();
  const [input, setInput] = useState("");
  const [comments, setComments] = useState<CommentProps[]>(allComments || []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    if (input == "") {
      return;
    }
    if (!session?.user?.email || !session?.user?.name) {
      return;
    }

    try {
      const docRef = await addDoc(collection(db, "comments"), {
        comment: input,
        created: new Date(),
        user: session?.user?.email,
        name: session?.user?.name,
        taskId: item?.taskId,
      });
      const data = {
        id: docRef.id,
        comment: input,
        user: session?.user?.email,
        name: session?.user?.name,
        taskId: item?.taskId,
      };
      setComments([...comments, data]);
      setInput("");
    } catch (error) {
      console.log(error);
    }
  }
  async function handleDeleteComment(id: string) {
    try {
      const docRef = doc(db, "comments", id);
      await deleteDoc(docRef);
      const deleteComment = comments.filter((comment) => comment.id != id);
      setComments(deleteComment);
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <div className={styles.container}>
      <Head>
        <title>Tarefa - Detalhes da tarefa</title>
      </Head>
      <main className={styles.main}>
        <h1>Tarefa</h1>
        <article className={styles.task}>
          <p>{item.task}</p>
        </article>
      </main>
      <section className={styles.commentsContainer}>
        <h2>Fazer comentário</h2>
        <form onSubmit={handleSubmit}>
          <Textarea
            value={input}
            onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
              setInput(e.target.value)
            }
            placeholder="Digite seu comentário..."
          />
          <button className={styles.button} disabled={!session?.user}>
            Enviar comentário
          </button>
        </form>
      </section>
      <section className={styles.commentsContainer}>
        <h2>Todos comentários</h2>
        {comments.length === 0 ? (
          <span>Nenhum comentário foi encontrado...</span>
        ) : (
          comments.map((item) => (
            <article className={styles.comment} key={item.id}>
              <div className={styles.headComment}>
                <label className={styles.commentLabel}>{item.name}</label>
                {item.user === session?.user?.email && (
                  <button
                    onClick={() => handleDeleteComment(item.id)}
                    className={styles.buttonTrash}
                  >
                    <FaTrash size={18} color="#ea3140" />
                  </button>
                )}
              </div>
              <p>{item.comment}</p>
            </article>
          ))
        )}
      </section>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async ({ params }) => {
  const id = params?.id as string;

  const docRef = doc(db, "tasks", id);
  const q = query(collection(db, "comments"), where("taskId", "==", id));
  const snapshot = await getDoc(docRef);
  const snapshotComments = await getDocs(q);

  const milliSeconds = snapshot.data()?.created?.seconds * 1000;

  let allComments: CommentProps[] = [];
  snapshotComments.forEach((doc) => {
    allComments.push({
      id: doc.id,
      comment: doc.data().comment,
      user: doc.data().user,
      name: doc.data().name,
      taskId: doc.data().taskId,
    });
  });

  if (snapshot.data() === undefined) {
    return {
      redirect: {
        destination: "/",
        permanent: false,
      },
    };
  }
  if (!snapshot.data()?.public) {
    return {
      redirect: {
        destination: "/",
        permanent: false,
      },
    };
  }

  return {
    props: {
      item: {
        task: snapshot.data()?.task,
        public: snapshot.data()?.public,
        created: new Date(milliSeconds).toLocaleDateString(),
        user: snapshot.data()?.user,
        taskId: id,
      },
      allComments: allComments,
    },
  };
};

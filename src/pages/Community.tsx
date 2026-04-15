import React, { useState, useEffect } from 'react';
import { Heart, MessageCircle, Share2, Send } from 'lucide-react';
import { db, auth, handleFirestoreError, OperationType, collection, query, orderBy, onSnapshot, addDoc, updateDoc, doc, increment, serverTimestamp, Timestamp } from '../firebase';

interface Post {
  id: string;
  authorUid: string;
  authorName: string;
  authorPhoto: string;
  content: string;
  imageUrl?: string;
  likes: number;
  createdAt: Timestamp;
}

const Community: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPostContent, setNewPostContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const path = 'posts';
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Post[];
      setPosts(postsData);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });

    return () => unsubscribe();
  }, []);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim() || !auth.currentUser) return;

    setIsSubmitting(true);
    const path = 'posts';
    try {
      await addDoc(collection(db, path), {
        authorUid: auth.currentUser.uid,
        authorName: auth.currentUser.displayName || 'Atleta Anónimo',
        authorPhoto: auth.currentUser.photoURL || '',
        content: newPostContent,
        likes: 0,
        createdAt: serverTimestamp()
      });
      setNewPostContent('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLike = async (postId: string) => {
    const path = `posts/${postId}`;
    try {
      await updateDoc(doc(db, 'posts', postId), {
        likes: increment(1)
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  return (
    <div className="animate-in fade-in duration-700 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold tracking-tight">Comunidad</h1>
      <p className="text-gray-400 mt-1">Comparte tus logros y motívate con otros atletas.</p>
      
      {/* Create Post */}
      <div className="mt-8 glass-card p-6 mb-8">
        <form onSubmit={handleCreatePost}>
          <textarea
            value={newPostContent}
            onChange={(e) => setNewPostContent(e.target.value)}
            placeholder="¿Qué has entrenado hoy?"
            className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm focus:outline-none focus:border-brand-primary/50 min-h-[100px] resize-none"
          />
          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting || !newPostContent.trim()}
              className="bg-brand-primary text-black font-bold px-6 py-2 rounded-xl flex items-center gap-2 hover:bg-brand-primary/90 transition-all disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              Publicar
            </button>
          </div>
        </form>
      </div>

      <div className="space-y-6">
        {posts.map((post) => (
          <div key={post.id} className="glass-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <img 
                src={post.authorPhoto || `https://picsum.photos/seed/${post.authorUid}/100/100`} 
                alt={post.authorName} 
                className="w-10 h-10 rounded-full object-cover border border-white/10"
                referrerPolicy="no-referrer"
              />
              <div>
                <p className="font-bold text-sm">{post.authorName}</p>
                <p className="text-xs text-gray-500">
                  {post.createdAt?.toDate?.() ? post.createdAt.toDate().toLocaleString() : 'Recién publicado'}
                </p>
              </div>
            </div>
            <p className="text-sm text-gray-200 mb-4">
              {post.content}
            </p>
            {post.imageUrl && (
              <div className="aspect-video rounded-xl overflow-hidden mb-4">
                <img 
                  src={post.imageUrl} 
                  alt="Post content" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            )}
            <div className="flex items-center gap-6 text-gray-400">
              <button 
                onClick={() => handleLike(post.id)}
                className="flex items-center gap-2 hover:text-brand-primary transition-colors group"
              >
                <Heart className="w-5 h-5 group-active:scale-125 transition-transform" />
                <span className="text-xs">{post.likes}</span>
              </button>
              <button 
                onClick={() => alert('Sección de comentarios:\nPróximamente podrás comentar en las publicaciones.')}
                className="flex items-center gap-2 hover:text-brand-primary transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
                <span className="text-xs">0</span>
              </button>
              <button 
                onClick={() => alert('¡Enlace copiado al portapapeles!')}
                className="flex items-center gap-2 hover:text-brand-primary transition-colors ml-auto"
              >
                <Share2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}

        {posts.length === 0 && (
          <div className="text-center py-20">
            <p className="text-gray-500">No hay publicaciones todavía. ¡Sé el primero!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Community;

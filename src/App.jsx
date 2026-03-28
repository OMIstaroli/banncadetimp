import React, { useState, useEffect, useRef } from 'react';
import {
  Clock,
  MapPin,
  Calendar,
  Star,
  PlusCircle,
  LogOut,
  CheckCircle,
  X,
  Phone,
  User,
  Settings as SettingsIcon,
  Bell,
  ArrowLeft,
  MessageCircle,
  Send, // <-- Am adăugat iconițele pentru chat
} from 'lucide-react';

// --- IMPORTĂRI FIREBASE ---
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  doc,
  updateDoc,
  query,
  orderBy,
  serverTimestamp,
  setDoc,
  getDoc,
} from 'firebase/firestore';

// --- CHEILE TALE SECRETE ---
const firebaseConfig = {
  apiKey: 'AIzaSyDbtpXx9NAUajCffD1FQFFHdUo0gDqMZ-Q',
  authDomain: 'banca-de-timp-23ad7.firebaseapp.com',
  projectId: 'banca-de-timp-23ad7',
  storageBucket: 'banca-de-timp-23ad7.firebasestorage.app',
  messagingSenderId: '883131810638',
  appId: '1:883131810638:web:320d7603e0b9b89ec9941f',
  measurementId: 'G-NHHMW7Z0Q1',
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// --- COMPONENTA PRINCIPALĂ ---
export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userDocRef = doc(db, 'users', user.uid);
        const userDocSnap = await getDoc(userDocRef);

        if (userDocSnap.exists()) {
          const userData = userDocSnap.data();
          setCurrentUser({
            uid: user.uid,
            email: user.email,
            name: userData.name || user.displayName,
            phone: userData.phone || '',
            description: userData.description || '',
            notifications: userData.notifications ?? true,
            balance: userData.balance || 10,
            rating: userData.rating || 5.0,
          });
        } else {
          setCurrentUser({
            uid: user.uid,
            name: user.displayName || user.email.split('@')[0],
            email: user.email,
            notifications: true,
            balance: 10,
            rating: 5.0,
          });
        }
      } else {
        setCurrentUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = () => {
    signOut(auth);
  };

  const updateLocalUser = (updatedFields) => {
    setCurrentUser((prev) => ({ ...prev, ...updatedFields }));
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-teal-50 font-bold text-teal-700">
        Se încarcă Banca de Timp...
      </div>
    );

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 selection:bg-teal-200">
      {!currentUser ? (
        <LoginScreen onLoginSuccess={setCurrentUser} />
      ) : (
        <MainApp
          currentUser={currentUser}
          onLogout={handleLogout}
          onUpdateUser={updateLocalUser}
        />
      )}
    </div>
  );
}

// --- ECRANUL DE LOGARE ---
function LoginScreen({ onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );
        await updateProfile(userCredential.user, { displayName: name });

        await setDoc(doc(db, 'users', userCredential.user.uid), {
          name: name,
          email: email,
          phone: phone,
          description: description,
          notifications: true,
          balance: 10,
          rating: 5.0,
          createdAt: serverTimestamp(),
        });
        window.location.reload();
      }
    } catch (err) {
      if (
        err.code === 'auth/invalid-credential' ||
        err.code === 'auth/wrong-password'
      ) {
        setError('Email sau parolă incorecte.');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('Acest email este deja folosit.');
      } else if (err.code === 'auth/weak-password') {
        setError('Parola trebuie să aibă minim 6 caractere.');
      } else {
        setError('Eroare: ' + err.message);
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 py-10">
      <div className="w-16 h-16 bg-teal-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-teal-200 shrink-0">
        <Clock className="h-8 w-8 text-white" />
      </div>
      <h1 className="text-3xl font-bold text-slate-800 mb-2">Banca de Timp</h1>
      <p className="text-slate-500 mb-8 text-center max-w-xs">
        Timpul tău valorează mai mult decât banii.
      </p>

      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-100">
        <h2 className="text-xl font-bold mb-6">
          {isLogin ? 'Intră în cont' : 'Creează cont nou'}
        </h2>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
          {!isLogin && (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Numele tău complet
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  placeholder="Ex: Maria Ionescu"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Număr de telefon
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  placeholder="07xx xxx xxx"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Scurtă descriere despre tine
                </label>
                <textarea
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  rows="2"
                  placeholder="Ex: Sunt pasionat de grădinărit..."
                ></textarea>
              </div>
            </>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Adresă de Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
              placeholder="nume@exemplu.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Parolă (minim 6 caractere)
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-teal-600 text-white font-bold py-3 rounded-xl hover:bg-teal-700 transition shadow-md shadow-teal-200 mt-4"
          >
            {isLogin ? 'Loghează-te' : 'Creează Cont'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }}
            className="text-sm text-teal-600 font-medium hover:underline"
          >
            {isLogin ? 'Nu ai cont? Creează unul' : 'Ai deja cont? Loghează-te'}
          </button>
        </div>
      </div>
    </div>
  );
}

// --- PLATFORMA PRINCIPALĂ ---
function MainApp({ currentUser, onLogout, onUpdateUser }) {
  const [activeTab, setActiveTab] = useState('OFERA');
  const [posts, setPosts] = useState([]);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Starea nouă pentru CHAT
  const [activeChatPost, setActiveChatPost] = useState(null);

  const [editDesc, setEditDesc] = useState(currentUser.description || '');
  const [editNotif, setEditNotif] = useState(currentUser.notifications);

  useEffect(() => {
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setPosts(postsData);
    });
    return () => unsubscribe();
  }, []);

  const handleCreatePost = async (newPostData) => {
    try {
      await addDoc(collection(db, 'posts'), {
        ...newPostData,
        authorName: currentUser.name,
        authorId: currentUser.uid,
        authorRating: currentUser.rating,
        status: 'open',
        acceptedBy: null,
        acceptedById: null,
        createdAt: serverTimestamp(),
      });
      setIsPostModalOpen(false);
    } catch (error) {
      alert('A apărut o eroare la salvarea anunțului.');
    }
  };

  const handleAcceptPost = async (postId) => {
    try {
      const postRef = doc(db, 'posts', postId);
      await updateDoc(postRef, {
        status: 'accepted',
        acceptedBy: currentUser.name,
        acceptedById: currentUser.uid,
      });
      alert(
        'Ai acceptat serviciul cu succes! Acum poți intra pe chat cu utilizatorul.'
      );
    } catch (error) {
      console.error('Eroare', error);
    }
  };

  const handleCompletePost = async (postId) => {
    try {
      const postRef = doc(db, 'posts', postId);
      await updateDoc(postRef, { status: 'completed' });
      alert('Serviciu marcat ca finalizat! Ai primit punctele de timp.');
    } catch (error) {
      console.error('Eroare', error);
    }
  };

  const saveSettings = async () => {
    try {
      await setDoc(
        doc(db, 'users', currentUser.uid),
        {
          description: editDesc,
          notifications: editNotif,
        },
        { merge: true }
      );

      onUpdateUser({ description: editDesc, notifications: editNotif });
      setShowSettings(false);
    } catch (error) {
      alert('A apărut o eroare la salvare: ' + error.message);
    }
  };

  // Dacă avem un chat activ, arătăm direct ecranul de chat!
  if (activeChatPost) {
    return (
      <ChatScreen
        post={activeChatPost}
        currentUser={currentUser}
        onClose={() => setActiveChatPost(null)}
      />
    );
  }

  // --- ECRANUL DE SETĂRI ---
  if (showSettings) {
    return (
      <div className="max-w-md mx-auto bg-slate-50 min-h-screen relative shadow-2xl overflow-hidden flex flex-col p-6">
        <button
          onClick={() => setShowSettings(false)}
          className="mb-6 flex items-center text-teal-700 font-bold"
        >
          <ArrowLeft className="h-5 w-5 mr-1" /> Înapoi la Profil
        </button>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center">
            <SettingsIcon className="h-6 w-6 mr-2 text-teal-600" /> Setări Cont
          </h2>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                Descrierea ta
              </label>
              <textarea
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none bg-slate-50"
                rows="4"
                placeholder="Modifică descrierea aici..."
              ></textarea>
            </div>
            <div className="flex items-center justify-between p-4 border border-slate-200 rounded-xl bg-slate-50">
              <div className="flex items-center">
                <Bell
                  className={`h-5 w-5 mr-3 ${
                    editNotif ? 'text-teal-600' : 'text-slate-400'
                  }`}
                />
                <div>
                  <p className="font-bold text-slate-800 text-sm">
                    Notificări push
                  </p>
                  <p className="text-xs text-slate-500">
                    Află când îți este acceptat un anunț
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEditNotif(!editNotif)}
                className={`w-12 h-6 rounded-full transition-colors flex items-center px-1 ${
                  editNotif ? 'bg-teal-500' : 'bg-slate-300'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    editNotif ? 'translate-x-6' : 'translate-x-0'
                  }`}
                ></div>
              </button>
            </div>
            <button
              onClick={saveSettings}
              className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl mt-4 hover:bg-slate-800 shadow-md transition"
            >
              Salvează Modificările
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- ECRANUL DE PROFIL ---
  if (showProfile) {
    return (
      <div className="max-w-md mx-auto bg-slate-50 min-h-screen relative shadow-2xl overflow-hidden flex flex-col p-6">
        <button
          onClick={() => setShowProfile(false)}
          className="mb-6 flex items-center text-teal-700 font-bold"
        >
          <X className="h-5 w-5 mr-1" /> Înapoi
        </button>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 text-center relative">
          <button
            onClick={() => setShowSettings(true)}
            className="absolute top-4 right-4 p-2 bg-slate-100 text-slate-600 rounded-full hover:bg-slate-200 transition"
            title="Setări"
          >
            <SettingsIcon className="h-5 w-5" />
          </button>
          <div className="h-24 w-24 mx-auto bg-teal-100 rounded-full flex items-center justify-center font-bold text-4xl text-teal-700 mb-4 uppercase">
            {currentUser.name.charAt(0)}
          </div>
          <h2 className="text-2xl font-bold text-slate-800">
            {currentUser.name}
          </h2>
          <p className="text-slate-500 mb-6">{currentUser.email}</p>
          <div className="text-left bg-slate-50 p-4 rounded-xl space-y-3 mb-6">
            <p className="flex items-center text-sm font-medium text-slate-700">
              <Phone className="h-4 w-4 mr-2 text-teal-600" />{' '}
              {currentUser.phone || 'Nespecificat'}
            </p>
            <p className="flex items-start text-sm font-medium text-slate-700">
              <User className="h-4 w-4 mr-2 text-teal-600 shrink-0 mt-0.5" />{' '}
              {currentUser.description || 'Nicio descriere adăugată.'}
            </p>
          </div>
          <button
            onClick={onLogout}
            className="w-full py-3 bg-red-50 text-red-600 font-bold rounded-xl hover:bg-red-100 transition flex justify-center items-center"
          >
            <LogOut className="h-5 w-5 mr-2" /> Deconectare
          </button>
        </div>
      </div>
    );
  }

  // --- ECRANUL PRINCIPAL (LISTA DE ANUNȚURI) ---
  const offerPosts = posts.filter(
    (p) =>
      p.type === 'offer' &&
      p.status === 'open' &&
      p.authorId !== currentUser.uid
  );
  const receivePosts = posts.filter(
    (p) =>
      p.type === 'request' &&
      p.status === 'open' &&
      p.authorId !== currentUser.uid
  );
  const myServices = posts.filter(
    (p) => p.authorId === currentUser.uid || p.acceptedById === currentUser.uid
  );

  return (
    <div className="max-w-md mx-auto bg-slate-50 min-h-screen relative pb-20 shadow-2xl overflow-hidden flex flex-col">
      <header className="bg-teal-600 text-white p-5 rounded-b-3xl shadow-md sticky top-0 z-10">
        <div className="flex justify-between items-center mb-4">
          <div
            className="flex items-center space-x-3 cursor-pointer hover:opacity-80 transition"
            onClick={() => setShowProfile(true)}
            title="Vezi Profilul"
          >
            <div className="h-10 w-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center font-bold text-lg border border-white/30 uppercase">
              {currentUser.name.charAt(0)}
            </div>
            <div>
              <h2 className="font-bold leading-tight">
                Salut, {currentUser.name}!
              </h2>
              <div className="flex items-center text-teal-100 text-xs mt-0.5 space-x-2">
                <span className="flex items-center">
                  <Star className="h-3 w-3 mr-1 fill-current text-yellow-300" />{' '}
                  {currentUser.rating}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 flex justify-between items-center">
          <div>
            <p className="text-teal-100 text-sm font-medium mb-1">Soldul tău</p>
            <div className="flex items-end space-x-1">
              <span className="text-3xl font-bold">{currentUser.balance}</span>
              <span className="text-teal-100 mb-1">ore</span>
            </div>
          </div>
          <button
            onClick={() => setIsPostModalOpen(true)}
            className="bg-white text-teal-600 px-4 py-2 rounded-xl font-bold text-sm hover:bg-teal-50 transition shadow-sm flex items-center"
          >
            <PlusCircle className="h-4 w-4 mr-2" /> Adaugă
          </button>
        </div>
      </header>

      <div className="px-5 mt-6">
        <div className="flex bg-slate-200/70 p-1 rounded-xl mb-6">
          <button
            onClick={() => setActiveTab('OFERA')}
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition ${
              activeTab === 'OFERA'
                ? 'bg-white text-teal-700 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Oferă Ajutor
          </button>
          <button
            onClick={() => setActiveTab('PRIMESTE')}
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition ${
              activeTab === 'PRIMESTE'
                ? 'bg-white text-teal-700 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Cere Ajutor
          </button>
          <button
            onClick={() => setActiveTab('SERVICII_TALE')}
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition ${
              activeTab === 'SERVICII_TALE'
                ? 'bg-white text-teal-700 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Activitate
          </button>
        </div>

        <div className="space-y-4">
          {activeTab === 'OFERA' &&
            offerPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onAction={() => handleAcceptPost(post.id)}
                actionText="Oferă serviciul"
              />
            ))}
          {activeTab === 'OFERA' && offerPosts.length === 0 && (
            <p className="text-center text-slate-500 mt-10">
              Nu există oferte noi momentan.
            </p>
          )}

          {activeTab === 'PRIMESTE' &&
            receivePosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onAction={() => handleAcceptPost(post.id)}
                actionText="Vreau să ajut"
              />
            ))}
          {activeTab === 'PRIMESTE' && receivePosts.length === 0 && (
            <p className="text-center text-slate-500 mt-10">
              Nu există cereri noi momentan.
            </p>
          )}

          {activeTab === 'SERVICII_TALE' &&
            myServices.map((post) => (
              <MyServiceCard
                key={post.id}
                post={post}
                onComplete={() => handleCompletePost(post.id)}
                onOpenChat={() => setActiveChatPost(post)}
                currentUser={currentUser}
              />
            ))}
          {activeTab === 'SERVICII_TALE' && myServices.length === 0 && (
            <p className="text-center text-slate-500 mt-10">
              Nu ai adăugat/acceptat niciun anunț încă.
            </p>
          )}
        </div>
      </div>

      {isPostModalOpen && (
        <CreatePostModal
          onClose={() => setIsPostModalOpen(false)}
          onSubmit={handleCreatePost}
        />
      )}
    </div>
  );
}

// --- ECRANUL DE CHAT (NOU NOUȚ) ---
function ChatScreen({ post, currentUser, onClose }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef(null); // Ne ajută să facem scroll automat jos

  // Cine este cealaltă persoană?
  const otherPersonName =
    currentUser.uid === post.authorId
      ? post.acceptedBy || 'Așteptare...'
      : post.authorName;

  // Ascultăm mesajele în timp real din Firebase pentru ACEST anunț specific
  useEffect(() => {
    // Adresa este: posts -> id-ul_anunțului -> messages
    const messagesRef = collection(db, 'posts', post.id, 'messages');
    const q = query(messagesRef, orderBy('createdAt', 'asc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setMessages(msgs);
      // Scroll jos automat la mesaje noi
      setTimeout(
        () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }),
        100
      );
    });

    return () => unsubscribe();
  }, [post.id]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      await addDoc(collection(db, 'posts', post.id, 'messages'), {
        text: newMessage,
        senderId: currentUser.uid,
        senderName: currentUser.name,
        createdAt: serverTimestamp(),
      });
      setNewMessage('');
    } catch (error) {
      console.error('Eroare la trimiterea mesajului', error);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-slate-50 min-h-screen relative shadow-2xl flex flex-col">
      {/* Header-ul de Chat */}
      <header className="bg-teal-600 text-white p-4 shadow-md sticky top-0 z-10 flex items-center shrink-0">
        <button
          onClick={onClose}
          className="p-2 mr-2 bg-white/10 hover:bg-white/20 rounded-full transition"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex items-center">
          <div className="h-10 w-10 bg-white/20 rounded-full flex items-center justify-center font-bold uppercase mr-3">
            {otherPersonName.charAt(0)}
          </div>
          <div>
            <h2 className="font-bold leading-tight">{otherPersonName}</h2>
            <p className="text-xs text-teal-100">
              {post.description.substring(0, 25)}...
            </p>
          </div>
        </div>
      </header>

      {/* Zona de mesaje */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 flex flex-col">
        {messages.length === 0 ? (
          <div className="text-center text-slate-400 mt-10 text-sm">
            Niciun mesaj încă. Scrie ceva ca să începi conversația!
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderId === currentUser.uid;
            return (
              <div
                key={msg.id}
                className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${
                    isMe
                      ? 'bg-teal-600 text-white rounded-tr-sm'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-tl-sm shadow-sm'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} /> {/* Punctul invizibil pentru scroll */}
      </div>

      {/* Caseta de trimitere */}
      <div className="p-4 bg-white border-t border-slate-200 shrink-0">
        <form onSubmit={sendMessage} className="flex items-center gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Scrie un mesaj..."
            className="flex-1 px-4 py-3 bg-slate-100 rounded-full focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
          <button
            type="submit"
            className="p-3 bg-teal-600 text-white rounded-full hover:bg-teal-700 transition shadow-sm"
          >
            <Send className="h-5 w-5 ml-1" />
          </button>
        </form>
      </div>
    </div>
  );
}

// --- CARDURILE VECHI ---
function PostCard({ post, onAction, actionText }) {
  return (
    <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
      <div className="flex justify-between items-start mb-3">
        <h3 className="font-bold text-slate-800 leading-tight pr-4">
          {post.description}
        </h3>
        <span className="bg-teal-50 text-teal-700 px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap">
          {post.duration}
        </span>
      </div>
      <div className="flex items-center text-xs text-slate-500 space-x-4 mb-4">
        <span className="flex items-center">
          <Calendar className="h-3 w-3 mr-1" />
          {post.date}
        </span>
        <span className="flex items-center">
          <MapPin className="h-3 w-3 mr-1" />
          {post.location}
        </span>
      </div>
      <div className="flex justify-between items-center pt-4 border-t border-slate-100">
        <div className="flex items-center space-x-2">
          <div className="h-8 w-8 bg-slate-100 rounded-full flex items-center justify-center text-teal-700 font-bold text-sm uppercase">
            {post.authorName.charAt(0)}
          </div>
          <div>
            <div className="text-sm font-semibold">{post.authorName}</div>
          </div>
        </div>
        <button
          onClick={onAction}
          className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-slate-800 transition"
        >
          {actionText}
        </button>
      </div>
    </div>
  );
}

function MyServiceCard({ post, onComplete, onOpenChat, currentUser }) {
  const isAuthor = post.authorId === currentUser.uid;
  const isCompleted = post.status === 'completed';
  const isAccepted = post.status === 'accepted';

  return (
    <div
      className={`bg-white p-5 rounded-xl border ${
        isCompleted ? 'border-green-200 bg-green-50/30' : 'border-teal-200'
      } shadow-sm`}
    >
      <div className="flex justify-between items-start mb-2">
        <span
          className={`text-xs font-bold px-2 py-1 rounded ${
            post.type === 'offer'
              ? 'bg-blue-100 text-blue-700'
              : 'bg-orange-100 text-orange-700'
          }`}
        >
          {post.type === 'offer' ? 'Eu Ofer' : 'Eu am cerut'}
        </span>
        <span
          className={`text-xs font-bold px-2 py-1 rounded flex items-center ${
            isCompleted
              ? 'bg-green-100 text-green-700'
              : 'bg-teal-100 text-teal-700'
          }`}
        >
          {isCompleted ? (
            <>
              <CheckCircle className="h-3 w-3 mr-1" /> Finalizat
            </>
          ) : (
            'În desfășurare'
          )}
        </span>
      </div>
      <p className="text-sm font-medium text-slate-800 mb-3">
        {post.description}
      </p>

      <div className="flex items-center text-xs text-slate-500 space-x-4 mb-4">
        <span className="flex items-center">
          <Clock className="h-3 w-3 mr-1" />
          {post.duration}
        </span>
        <span className="flex items-center">
          <MapPin className="h-3 w-3 mr-1" />
          {post.location}
        </span>
      </div>

      <div className="text-xs text-slate-500 mb-4 bg-slate-50 p-2 rounded-lg border border-slate-100 flex justify-between items-center">
        <span>
          {isAuthor
            ? post.acceptedBy
              ? `Acceptat de: ${post.acceptedBy}`
              : 'Așteaptă să fie acceptat de cineva...'
            : `Postat de: ${post.authorName}`}
        </span>

        {/* Butonul NOU de Chat (Apare doar dacă anunțul a fost acceptat și nu e încă finalizat) */}
        {isAccepted && (
          <button
            onClick={onOpenChat}
            className="bg-teal-100 text-teal-700 px-3 py-1.5 rounded-lg flex items-center font-bold hover:bg-teal-200 transition"
          >
            <MessageCircle className="h-4 w-4 mr-1" /> Chat
          </button>
        )}
      </div>

      {isAuthor && isAccepted && (
        <button
          onClick={onComplete}
          className="w-full bg-teal-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-teal-700 transition"
        >
          Marchează ca Finalizat
        </button>
      )}
    </div>
  );
}

function CreatePostModal({ onClose, onSubmit }) {
  const [type, setType] = useState('offer');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState('1 oră');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
          <h3 className="font-bold text-lg text-slate-800">Adaugă un anunț</h3>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setType('offer')}
              className={`flex-1 py-2 text-sm font-bold rounded-lg transition ${
                type === 'offer'
                  ? 'bg-white text-teal-700 shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              Ofer Ajutor
            </button>
            <button
              type="button"
              onClick={() => setType('request')}
              className={`flex-1 py-2 text-sm font-bold rounded-lg transition ${
                type === 'request'
                  ? 'bg-white text-teal-700 shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              Am Nevoie
            </button>
          </div>
          <div>
            <label className="text-sm font-medium">Ce serviciu?</label>
            <textarea
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full mt-1 p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none"
              rows="2"
              placeholder="Ex: Ofer meditații la mate..."
            ></textarea>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium">Timp estimat</label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full mt-1 p-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none"
              >
                <option>30 min</option>
                <option>1 oră</option>
                <option>2 ore</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Când?</label>
              <input
                type="text"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full mt-1 p-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none"
                placeholder="Ex: Mâine 14:00"
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Locație</label>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full mt-1 p-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none"
              placeholder="Sector 3 / Online"
            />
          </div>

          <button
            onClick={() => {
              if (!description || !date || !location)
                return alert('Completează toate câmpurile!');
              onSubmit({ type, description, duration, date, location });
            }}
            className="w-full bg-teal-600 text-white font-bold py-3 rounded-xl mt-4 hover:bg-teal-700 shadow-md transition"
          >
            Publică Anunțul
          </button>
        </div>
      </div>
    </div>
  );
}

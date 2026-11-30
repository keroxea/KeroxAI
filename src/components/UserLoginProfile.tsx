import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  LogIn, 
  LogOut, 
  Shield, 
  Check, 
  UserPlus, 
  X, 
  IdCard, 
  Fingerprint, 
  Cpu, 
  Zap, 
  Sparkles,
  Lock,
  Calendar,
  Layers,
  Key
} from 'lucide-react';

interface UserSession {
  username: string;
  role: string;
  clearance: string; // e.g., 'Creator', 'Admin', 'Analyst', 'Guest'
  bio?: string;
  enlistedAt: string;
  messagesSent: number;
  age?: string;
  gender?: string;
}

interface UserLoginProfileProps {
  theme: 'dark' | 'light';
  language: string | null;
  isSidebarExpanded: boolean;
  onUserChange?: (username: string | null) => void;
}

const profileTranslations: Record<string, Record<string, string>> = {
  en: {
    err_fill_all: "Please fill in all credentials.",
    success_established: "Operational interface established!",
    success_login: "Successfully logged in!",
    err_invalid: "Access Denied: Invalid Username or Password.",
    err_req: "Username and Password are mandatory.",
    err_min: "Username must be at least 3 characters.",
    err_exists: "This username is already registered!",
    default_bio: "System user.",
    acc_login_title: "User Account",
    cognitive_account: "COGNITIVE ACCOUNT",
    disconnected_session: "Disconnected Session",
    login_connect_btn: "User Login / Connect",
    secure_logout: "Terminal Disconnect",
    dialog_header: "Primary Terminal Authorization Hub",
    network_pos: "NETWORK POSITION",
    auth_date: "AUTHORIZATION DATE",
    age: "AGE",
    gender: "GENDER",
    sys_status_authorized: "Sovereign nodes enabled. All operational controls configured successfully.",
    btn_dismiss: "DISMISS",
    btn_disconnect: "TERMINAL DISCONNECT",
    btn_agent_signin: "AGENT SIGN IN",
    btn_new_enlistment: "NEW ENLISTMENT",
    label_username: "Username",
    label_password: "Password",
    info_registry: "Authorized system accounts configure secondary cognitive processes. Preset logins are loaded automatically into node registries.",
    btn_establish: "ESTABLISH ACCOUNT INTERFACE",
    gender_male: "Male",
    gender_female: "Female",
    gender_other: "Other / Prefer Not to Say",
    placeholder_bio: "Synthesized to resolve complex alignments.",
    btn_register_entry: "REGISTER ENTRY & SIGN IN",
    preset_keys: "Preset keys: 625462 / analysis",
    taken: "Username taken!",
    available: "Username is available",
    min_chars: "Min 3 characters!",
    role_creator: "System Creator",
    bio_creator: "KRX-ONE core controller architect.",
    role_analyst: "Senior Analyst",
    bio_analyst: "Neural network behavior specialist."
  },
  tr: {
    err_fill_all: "Lütfen tüm haneleri doldurun.",
    success_established: "Sisteme giriş sağlandı. Yetkiler alındı!",
    success_login: "Giriş başarılı!",
    err_invalid: "Erişim Reddedildi: Geçersiz Kullanıcı adı veya Parola.",
    err_req: "Kullanıcı adı ve parola zorunludur.",
    err_min: "Kullanıcı adı en az 3 karakter olmalıdır.",
    err_exists: "Bu kullanıcı adı sistemde halihazırda tescillidir!",
    default_bio: "Sistem kullanıcısı.",
    acc_login_title: "Hesap Girişi",
    cognitive_account: "KULLANICI GİRİŞİ",
    disconnected_session: "Bağlantısız Oturum",
    login_connect_btn: "Kullanıcı Girişi / Kayıt",
    secure_logout: "Güvenli Çıkış",
    dialog_header: "Ana Terminal Kimlik Doğrulama Katmanı",
    network_pos: "AĞ ROLÜ",
    auth_date: "KAYIT TARİHİ",
    age: "YAŞ",
    gender: "CİNSİYET",
    sys_status_authorized: "Kritik alt modül parametreleri ve model ağırlık finetuning düzenlenebilir durumda.",
    btn_dismiss: "TERMİNALİ KAPA",
    btn_disconnect: "GÜVENLİ ÇIKIŞ",
    btn_agent_signin: "OMURGA OPERATÖRÜ",
    btn_new_enlistment: "KAYIT OL VE BAĞLAN",
    label_username: "Kullanıcı adı",
    label_password: "Parola",
    info_registry: "Sisteme katılmış kayıtlı kullanıcılar ana yetki filtrelerini açar. Yerel ana bilgisayarda barındırılan preset şifre testi uygulayabilirsiniz.",
    btn_establish: "TERMİNALİ AKTİVE ET",
    gender_male: "Erkek",
    gender_female: "Kadın",
    gender_other: "Diğer / Belirtmek İstemiyorum",
    placeholder_bio: "Kabiliyet sınırları aşmak için tasarlanmıştır.",
    btn_register_entry: "KAYIT OL VE OTURUM AÇ",
    preset_keys: "Hazır şifreler: 625462 / analysis",
    taken: "Bu kullanıcı adı kullanılıyor!",
    available: "Kullanıcı adı uygun",
    min_chars: "Minimum 3 karakter!",
    role_creator: "Sistem Yaratıcısı",
    bio_creator: "KRX-ONE ana kontrolör mimarı.",
    role_analyst: "Kıdemli Analist",
    bio_analyst: "Yapay sinir ağları davranış uzmanı."
  },
  gr: {
    err_fill_all: "Παρακαλώ συμπληρώστε όλα τα στοιχεία.",
    success_established: "Η επιχειρησιακή διεπαφή δημιουργήθηκε!",
    success_login: "Επιτυχής σύνδεση!",
    err_invalid: "Άρνηση Πρόσβασης: Μη έγκυρο όνομα χρήστη ή κωδικός.",
    err_req: "Το όνομα χρήστη και ο κωδικός είναι υποχρεωτικά.",
    err_min: "Το όνομα χρήστη πρέπει να είναι τουλάχιστον 3 χαρακτήρες.",
    err_exists: "Αυτό το όνομα χρήστη είναι ήδη εγγεγραμμένο!",
    default_bio: "Χρήστης συστήματος.",
    acc_login_title: "Λογαριασμός Χρήστη",
    cognitive_account: "ΓΝΩΣΤΙΚΟΣ ΛΟΓΑΡΙΑΣΜΟΣ",
    disconnected_session: "Αποσυνδεδεμένη Συνεδρία",
    login_connect_btn: "Σύνδεση Χρήστη / Εγγραφή",
    secure_logout: "Αποσύνδεση Τερματικού",
    dialog_header: "Κύριος Κόμβος Εξουσιοδότησης Τερματικού",
    network_pos: "ΘΕΣΗ ΔΙΚΤΥΟΥ",
    auth_date: "ΗΜΕΡΟΜΗΝΙΑ ΕΞΟΥΣΙΟΔΟΤΗΣΗΣ",
    age: "ΗΛΙΚΙΑ",
    gender: "ΦΥΛΟ",
    sys_status_authorized: "Οι κυρίαρχοι κόμβοι ενεργοποιήθηκαν. Όλα τα επιχειρησιακά στοιχεία ελέγχου διαμορφώθηκαν.",
    btn_dismiss: "ΑΠΟΡΡΙΨΗ",
    btn_disconnect: "ΑΠΟΣΥΝΔΕΣΗ ΤΕΡΜΑΤΙΚΟΥ",
    btn_agent_signin: "ΕΙΣΟΔΟΣ ΠΡΑΚΤΟΡΑ",
    btn_new_enlistment: "ΝΕΑ ΕΓΓΡΑΦΗ",
    label_username: "Όνομα χρήστη",
    label_password: "Κωδικός πρόσβασης",
    info_registry: "Οι εξουσιοδοτημένοι λογαριασμοί συστήματος διαμορφώνουν δευτερεύουσες γνωστικές διαδικασίες.",
    btn_establish: "ΔΗΜΙΟΥΡΓΙΑ ΔΙΕΠΑΦΗΣ ΛΟΓΑΡΙΑΣΜΟΥ",
    gender_male: "Άνδρας",
    gender_female: "Γυναίκα",
    gender_other: "Άλλο / Προτιμώ να μην απαντήσω",
    placeholder_bio: "Συντίθεται για την επίλυση πολύπλοκων ευθυγραμμίσεων.",
    btn_register_entry: "ΕΓΓΡΑΦΗ ΕΙΣΟΔΟΥ & ΣΥΝΔΕΣΗ",
    preset_keys: "Προκαθορισμένα κλειδιά: 625462 / analysis",
    taken: "Το όνομα χρήστη χρησιμοποιείται!",
    available: "Το όνομα χρήστη είναι διαθέσιμο",
    min_chars: "Ελάχιστα 3 χαρακτήρες!",
    role_creator: "Δημιουργός Συστήματος",
    bio_creator: "Αρχιτέκτονας κύριου ελεγκτή KRX-ONE.",
    role_analyst: "Κορυφαίος Αναλυτής",
    bio_analyst: "Ειδικός συμπεριφοράς νευρωνικών δικτύων."
  },
  ru: {
    err_fill_all: "Пожалуйста, заполните все поля.",
    success_established: "Операционный интерфейс установлен!",
    success_login: "Успешный вход в систему!",
    err_invalid: "Доступ запрещен: Неверное имя пользователя или пароль.",
    err_req: "Имя пользователя и пароль обязательны.",
    err_min: "Имя пользователя должно содержать не менее 3 символов.",
    err_exists: "Это имя пользователя уже зарегистрировано!",
    default_bio: "Пользователь системы.",
    acc_login_title: "Аккаунт пользователя",
    cognitive_account: "КОГНИТИВНЫЙ АККАУНТ",
    disconnected_session: "Отключенный сеанс",
    login_connect_btn: "Вход пользователя / Регистрация",
    secure_logout: "Отключение терминала",
    dialog_header: "Основной центр авторизации терминала",
    network_pos: "СЕТЕВАЯ ПОЗИЦИЯ",
    auth_date: "ДАТА АВТОРИЗАЦИИ",
    age: "ВОЗРАСТ",
    gender: "ПОЛ",
    sys_status_authorized: "Суверенные узлы включены. Все операционные элементы управления успешно настроены.",
    btn_dismiss: "ЗАКРЫТЬ",
    btn_disconnect: "ОТКЛЮЧИТЬ ТЕРМИНАЛ",
    btn_agent_signin: "ВХОД ОПЕРАТОРА",
    btn_new_enlistment: "НОВАЯ РЕГИСТРАЦИЯ",
    label_username: "Имя пользователя",
    label_password: "Пароль",
    info_registry: "Авторизованные системные учетные записи настраивают вторичные когнические процессы.",
    btn_establish: "АКТИВИРОВАТЬ ИНТЕРФЕЙС АККАУНТА",
    gender_male: "Мужской",
    gender_female: "Женский",
    gender_other: "Другое / Не хочу укавать",
    placeholder_bio: "Синтезировано для удовлетворения сложных соответствий.",
    btn_register_entry: "ЗАРЕГИСТРИРОВАТЬСЯ И ВОЙТИ",
    preset_keys: "Предустановленные ключи: 625462 / analysis",
    taken: "Имя пользователя занято!",
    available: "Имя пользователя доступно",
    min_chars: "Мин. 3 символа!",
    role_creator: "Создатель системы",
    bio_creator: "Архитектор главного контроллера KRX-ONE.",
    role_analyst: "Старший аналитик",
    bio_analyst: "Специалист по поведению нейросетей."
  },
  de: {
    err_fill_all: "Bitte füllen Sie alle Anmeldedaten aus.",
    success_established: "Betriebliche Schnittstelle eingerichtet!",
    success_login: "Anmeldung erfolgreich!",
    err_invalid: "Zugriff verweigert: Ungültiger Benutzername oder Passwort.",
    err_req: "Benutzername und Passwort sind erforderlich.",
    err_min: "Benutzername muss mindestens 3 Zeichen lang sein.",
    err_exists: "Dieser Benutzername ist bereits registriert!",
    default_bio: "Systembenutzer.",
    acc_login_title: "Benutzerkonto",
    cognitive_account: "KOGNITIVES KONTO",
    disconnected_session: "Getrennte Sitzung",
    login_connect_btn: "Benutzer-Anmeldung / Registrierung",
    secure_logout: "Terminal trennen",
    dialog_header: "Haupt-Terminal-Autorisierungszentrum",
    network_pos: "NETZWERKPOSITION",
    auth_date: "AUTORISIERUNGSDATUM",
    age: "ALTER",
    gender: "GESCHLECHT",
    sys_status_authorized: "Souveräne Knoten aktiviert. Alle Betriebskontrollen erfolgreich konfiguriert.",
    btn_dismiss: "SCHLIESSEN",
    btn_disconnect: "TERMINAL TRENNEN",
    btn_agent_signin: "OPERATOR ANMELDUNG",
    btn_new_enlistment: "NEUE EINTRAGUNG",
    label_username: "Benutzername",
    label_password: "Passwort",
    info_registry: "Autorisierte Systemkonten konfigurieren sekundäre kognitive Prozesse.",
    btn_establish: "KONTO-SCHNITTSTELLE AKTIVIEREN",
    gender_male: "Männlich",
    gender_female: "Weiblich",
    gender_other: "Andere / Keine Angabe",
    placeholder_bio: "Synthetisiert, um komplexe Ausrichtungen zu lösen.",
    btn_register_entry: "EINTRAG REGISTRIEREN & ANMELDEN",
    preset_keys: "Preset-Schlüssel: 625462 / analysis",
    taken: "Benutzername vergeben!",
    available: "Benutzername ist verfügbar",
    min_chars: "Min. 3 Zeichen!",
    role_creator: "Systemschöpfer",
    bio_creator: "KRX-ONE Hauptcontroller-Architekt.",
    role_analyst: "Leitender Analyst",
    bio_analyst: "Experte für neuronale Netzwerkverhalten."
  },
  ja: {
    err_fill_all: "すべての資格情報を入力してください。",
    success_established: "動作インターフェースが確立されました！",
    success_login: "ログインに成功しました！",
    err_invalid: "アクセス拒否：ユーザー名またはパスワードが無効です。",
    err_req: "ユーザー名とパスワードは必須です。",
    err_min: "ユーザー名は3文字以上必要です。",
    err_exists: "このユーザー名は既に登録されています！",
    default_bio: "システムユーザー。",
    acc_login_title: "ユーザーアカウント",
    cognitive_account: "認知アカウント",
    disconnected_session: "切断されたセッション",
    login_connect_btn: "ユーザーログイン / 接続",
    secure_logout: "ターミナル切断",
    dialog_header: "プライマリターミナル承認ハブ",
    network_pos: "ネットワークポジション",
    auth_date: "承認日",
    age: "年齢",
    gender: "性別",
    sys_status_authorized: "ソブリンノードが有効になりました。すべての操作コントロールが正常に構成されました。",
    btn_dismiss: "閉じる",
    btn_disconnect: "ターミナル切断",
    btn_agent_signin: "エージェントサインイン",
    btn_new_enlistment: "新規募集",
    label_username: "ユーザー名",
    label_password: "パスワード",
    info_registry: "承認されたシステムアカウントは、セカンダリ認知プロセスを構成します。",
    btn_establish: "アカウントインターフェースを確立",
    gender_male: "男性",
    gender_female: "女性",
    gender_other: "その他 / 回答しない",
    placeholder_bio: "複雑なアライメントを解決するために合成されました。",
    btn_register_entry: "エントリを登録してサインイン",
    preset_keys: "プリセットキー: 625462 / analysis",
    taken: "ユーザー名は使われています！",
    available: "ユーザー名は利用可能です",
    min_chars: "最小3文字必要です！",
    role_creator: "システム創設者",
    bio_creator: "KRX-ONEコアコントローラーアーキテクト。",
    role_analyst: "シニアアナリスト",
    bio_analyst: "ニューラルネットワーク動作スペシャリスト。"
  }
};

const DEFAULT_USERS = [
  { username: 'KEROXEA', password: '625462', role: 'Sistem Yaratıcısı // Creator', clearance: 'LEVEL 5 (MAX)', bio: 'KRX-ONE ana kontrolör mimarı.', enlistedAt: '2026-05-01', age: String(new Date().getFullYear() - 2008), gender: 'Erkek' },
  { username: 'Analyst', password: 'analysis', role: 'Kıdemli Analist // Senior Analyst', clearance: 'LEVEL 4', bio: 'Yapay sinir ağları davranış uzmanı.', enlistedAt: '2026-05-12', age: '29', gender: 'Kadın' }
];

export default function UserLoginProfile({ theme, language, isSidebarExpanded, onUserChange }: UserLoginProfileProps) {
  const isTr = language === 'tr';
  const isDark = theme === 'dark';
  
  const currentLang = language || 'en';
  const tp = (key: string): string => {
    const dict = profileTranslations[currentLang] || profileTranslations.en;
    return dict[key] || profileTranslations.en[key] || key;
  };

  // Storage and User state
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
  const [showPortal, setShowPortal] = useState(false);
  const [tab, setTab] = useState<'login' | 'register'>('login');

  // Form states
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [regUser, setRegUser] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regBio, setRegBio] = useState('');
  const [regAge, setRegAge] = useState('');
  const [regGender, setRegGender] = useState('Erkek');

  // Error / Success feedbacks
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const getDisplayDetails = () => {
    if (!currentUser) return null;
    
    let displayRole = currentUser.role;
    let displayBio = currentUser.bio || '';
    let displayAge = currentUser.age || '';
    let displayGender = currentUser.gender || '';
    
    if (currentUser.username.toUpperCase() === 'KEROXEA') {
      displayRole = tp('role_creator');
      displayBio = tp('bio_creator');
      displayAge = String(new Date().getFullYear() - 2008);
      displayGender = tp('gender_male');
    } else if (currentUser.username === 'Analyst') {
      displayRole = tp('role_analyst');
      displayBio = tp('bio_analyst');
      displayGender = tp('gender_female');
    } else {
      // For custom registered users
      if (displayGender === 'Erkek' || displayGender === 'Male') {
        displayGender = tp('gender_male');
      } else if (displayGender === 'Kadın' || displayGender === 'Female') {
        displayGender = tp('gender_female');
      } else if (displayGender && (displayGender.includes('Diğer') || displayGender.includes('Other') || displayGender.includes('Diğer / Belirtmek İstemiyorum') || displayGender.includes('Prefer Not to Say'))) {
        displayGender = tp('gender_other');
      }
    }
    
    return {
      role: displayRole,
      bio: displayBio,
      age: displayAge,
      gender: displayGender
    };
  };

  const displayDetails = getDisplayDetails();

  // Loaded saved registry
  const [userRegistry, setUserRegistry] = useState<any[]>([]);

  // Load user session and user registry on mount
  useEffect(() => {
    // Current Session
    const savedSession = localStorage.getItem('keroxai_active_session');
    if (savedSession) {
      try {
        const parsed = JSON.parse(savedSession);
        setCurrentUser(parsed);
        if (onUserChange) onUserChange(parsed.username);
      } catch (e) {
        localStorage.removeItem('keroxai_active_session');
      }
    }

    // Custom accounts registry
    const registry = localStorage.getItem('keroxai_users_registry');
    if (registry) {
      try {
        setUserRegistry(JSON.parse(registry));
      } catch (e) {
        setUserRegistry([]);
      }
    }
  }, []);

  const saveSession = (session: UserSession) => {
    localStorage.setItem('keroxai_active_session', JSON.stringify(session));
    setCurrentUser(session);
    if (onUserChange) onUserChange(session.username);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!loginUser || !loginPass) {
      setErrorMsg(tp('err_fill_all'));
      return;
    }

    // 1. Check default preset users
    const defaultMatched = DEFAULT_USERS.find(
      u => u.username.toLowerCase() === loginUser.toLowerCase() && u.password === loginPass
    );

    if (defaultMatched) {
      const session: UserSession = {
        username: defaultMatched.username,
        role: defaultMatched.role,
        clearance: defaultMatched.clearance,
        bio: defaultMatched.bio,
        enlistedAt: defaultMatched.enlistedAt,
        messagesSent: Math.floor(Math.random() * 85) + 15,
        age: defaultMatched.age,
        gender: defaultMatched.gender
      };
      saveSession(session);
      setSuccessMsg(tp('success_established'));
      setTimeout(() => {
        setShowPortal(false);
        setSuccessMsg('');
        setLoginUser('');
        setLoginPass('');
      }, 1500);
      return;
    }

    // 2. Check custom user registry
    const customMatched = userRegistry.find(
      u => u.username.toLowerCase() === loginUser.toLowerCase() && u.password === loginPass
    );

    if (customMatched) {
      const session: UserSession = {
        username: customMatched.username,
        role: customMatched.role || 'Kullanıcı // User',
        clearance: customMatched.clearance || 'LEVEL 1 (BASIC)',
        bio: customMatched.bio,
        enlistedAt: customMatched.enlistedAt,
        messagesSent: 0,
        age: customMatched.age,
        gender: customMatched.gender
      };
      saveSession(session);
      setSuccessMsg(tp('success_login'));
      setTimeout(() => {
        setShowPortal(false);
        setSuccessMsg('');
        setLoginUser('');
        setLoginPass('');
      }, 1500);
      return;
    }

    // No credentials matched
    setErrorMsg(tp('err_invalid'));
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!regUser || !regPass) {
      setErrorMsg(tp('err_req'));
      return;
    }

    if (regUser.length < 3) {
      setErrorMsg(tp('err_min'));
      return;
    }

    // Check duplication
    const defaultDuplicate = DEFAULT_USERS.some(u => u.username.toLowerCase() === regUser.toLowerCase());
    const customDuplicate = userRegistry.some(u => u.username.toLowerCase() === regUser.toLowerCase());

    if (defaultDuplicate || customDuplicate) {
      setErrorMsg(tp('err_exists'));
      return;
    }

    const newUser = {
      username: regUser,
      password: regPass,
      role: 'Kullanıcı // User',
      clearance: 'LEVEL 1 (BASIC)',
      age: regAge,
      gender: regGender,
      bio: regBio || tp('default_bio'),
      enlistedAt: new Date().toISOString().split('T')[0]
    };

    const nextRegistry = [...userRegistry, newUser];
    localStorage.setItem('keroxai_users_registry', JSON.stringify(nextRegistry));
    setUserRegistry(nextRegistry);

    // Auto log in immediately
    const session: UserSession = {
      username: newUser.username,
      role: newUser.role,
      clearance: newUser.clearance,
      bio: newUser.bio,
      enlistedAt: newUser.enlistedAt,
      messagesSent: 0,
      age: newUser.age,
      gender: newUser.gender
    };
    saveSession(session);

    setSuccessMsg(tp('success_established'));
    setTimeout(() => {
      setShowPortal(false);
      setSuccessMsg('');
      setRegUser('');
      setRegPass('');
      setRegBio('');
      setRegAge('');
    }, 1500);
  };

  const handleLogOut = () => {
    localStorage.removeItem('keroxai_active_session');
    setCurrentUser(null);
    if (onUserChange) onUserChange(null);
  };

  return (
    <div className="w-full flex flex-col justify-center select-none">
      
      {/* SIDEBAR MINI BUTTON / TRIGGER SECTION */}
      <div className="w-full flex justify-center px-0.5">
        <div 
          role="button"
          tabIndex={0}
          onClick={() => setShowPortal(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setShowPortal(true);
            }
          }}
          className={`group relative rounded-full transition-all duration-300 flex items-center cursor-pointer select-none focus:outline-none focus:ring-1 focus:ring-red-500/50 ${
            isSidebarExpanded 
              ? 'w-full px-5 py-3 gap-3 justify-start' 
              : 'p-3.5 justify-center'
          } ${
            currentUser
              ? isDark 
                ? 'bg-gradient-to-r from-red-500/10 to-transparent border border-red-500/20 text-red-400 hover:border-red-500/40'
                : 'bg-red-500/5 border border-red-200 text-red-600 hover:border-red-400'
              : isDark
                ? 'bg-white/5 text-slate-400 hover:text-white border border-white/5 hover:border-red-500/25'
                : 'bg-black/5 text-slate-600 hover:text-black border border-black/5 hover:border-red-500/25'
          }`}
          title={currentUser ? currentUser.username : tp('acc_login_title')}
        >
          {/* Pulsing Avatar Frame Indicator */}
          <div className="relative shrink-0 flex items-center justify-center">
            {currentUser ? (
              <div className="w-6 h-6 rounded-full bg-red-500/20 border border-red-500 flex items-center justify-center text-[11px] font-bold text-red-400 uppercase tracking-widest font-mono">
                {currentUser.username[0]}
              </div>
            ) : (
              <User size={18} className="text-slate-400 group-hover:text-red-400 transition-colors" />
            )}
            
            {/* Pulsing state dot at corner */}
            <span className={`absolute -bottom-1 -right-1 w-2.5 h-2.5 rounded-full border-2 ${isDark ? 'border-[#080812]' : 'border-white'} ${
              currentUser ? 'bg-emerald-500 animate-pulse' : 'bg-slate-500'
            }`} />
          </div>

          {/* Label when expands */}
          {isSidebarExpanded ? (
            <div className="flex flex-col text-left truncate min-w-0 flex-1">
              <span className={`text-[10px] font-mono font-bold tracking-wider uppercase truncate ${
                currentUser ? 'text-red-400' : isDark ? 'text-slate-350' : 'text-slate-800'
              }`}>
                {currentUser ? currentUser.username : tp('cognitive_account')}
              </span>
              <span className="text-[9px] font-mono opacity-60 truncate">
                {currentUser ? (displayDetails?.role || currentUser.role.split('//')[0]) : tp('disconnected_session')}
              </span>
            </div>
          ) : (
            <span className={`absolute left-16 text-[10px] font-mono font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all border shadow-2xl whitespace-nowrap z-[60] ${
              theme === 'light' ? 'bg-white text-black border-slate-200' : 'bg-[#080812] text-white border-white/10'
            }`}>
              {currentUser ? `${currentUser.username} (${currentUser.clearance})` : tp('login_connect_btn')}
            </span>
          )}

          {/* Quick exit shortcut icon on expanded mode */}
          {isSidebarExpanded && currentUser && (
            <button 
              onClick={(e) => {
                e.stopPropagation();
                handleLogOut();
              }}
              className="absolute right-3 p-1 rounded hover:bg-red-500/20 text-red-400 hover:text-white transition-all opacity-50 hover:opacity-100"
              title={tp('secure_logout')}
            >
              <LogOut size={13} />
            </button>
          )}
        </div>
      </div>

      {/* PORTAL MAIN LOGIN DIALOG MODAL Overlay */}
      <AnimatePresence>
        {showPortal && (
          <div className="fixed inset-0 bg-[#000]/80 backdrop-blur-md flex items-center justify-center p-4 z-[1001] select-text">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className={`rounded-3xl border w-full max-w-lg overflow-hidden relative ${
                isDark 
                  ? 'bg-[#0d0d18] border-white/5 shadow-2xl shadow-red-505/10' 
                  : 'bg-white border-slate-200 shadow-2xl shadow-slate-300'
              }`}
            >
              
              {/* Backglow Ambient decoration */}
              <div className="absolute top-0 left-1/4 w-1/2 h-20 bg-red-500/5 blur-3xl pointer-events-none rounded-full" />

              {/* Portal Header */}
              <div className="px-6 py-5 border-b border-black/5 dark:border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Fingerprint className="text-red-500 shrink-0" size={22} />
                  <div>
                    <h3 className={`text-sm font-mono font-bold tracking-[0.15em] uppercase ${isDark ? 'text-white' : 'text-slate-800'}`}>
                      KEROX.SYS // SECURE_PORTAL
                    </h3>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                      {tp('dialog_header')}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    setShowPortal(false);
                    setErrorMsg('');
                    setSuccessMsg('');
                  }}
                  className="p-1.5 rounded-lg hover:bg-red-500/10 text-slate-400 hover:text-red-400 transition-all border border-transparent hover:border-red-500/20"
                >
                  <X size={16} />
                </button>
              </div>

              {/* PORTAL CONTENT CONTROLLER */}
              <div className="p-6">
                
                {currentUser ? (
                  /* USER PROFILE ACCOUNT CARD (CONNECTED STATE) */
                  <div className="flex flex-col gap-6">
                    <div className="flex items-center gap-4 p-4 rounded-2xl bg-red-500/5 border border-red-500/20 relative">
                      <div className="w-14 h-14 rounded-xl bg-red-500/10 border border-red-500 flex items-center justify-center text-2xl font-bold font-mono text-red-400 uppercase">
                        {currentUser.username[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-red-500 px-2 py-0.5 border border-red-500/20 rounded-md bg-red-500/5 inline-block">
                          {currentUser.clearance}
                        </span>
                        <h4 className={`text-lg font-bold tracking-tight uppercase truncate mt-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                          {currentUser.username}
                        </h4>
                        <p className={`text-xs mt-0.5 line-clamp-1 italic ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                          "{displayDetails?.bio || currentUser.bio}"
                        </p>
                      </div>
                      <Shield className="absolute top-4 right-4 text-emerald-400 opacity-85" size={18} />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className={`p-4 rounded-xl border flex flex-col gap-1 ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                        <span className="text-[8px] font-mono font-bold text-slate-500 uppercase">{tp('network_pos')}</span>
                        <span className={`text-xs font-semibold truncate ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{displayDetails?.role || currentUser.role.split('//')[0]}</span>
                      </div>
                      <div className={`p-4 rounded-xl border flex flex-col gap-1 ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                        <span className="text-[8px] font-mono font-bold text-slate-500 uppercase">{tp('auth_date')}</span>
                        <span className="text-xs font-semibold font-mono text-white flex items-center gap-1.5">
                          <Calendar size={12} className="text-slate-400" />
                          {currentUser.enlistedAt}
                        </span>
                      </div>
                      {(displayDetails?.age || currentUser.age) && (
                        <div className={`p-4 rounded-xl border flex flex-col gap-1 ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                          <span className="text-[8px] font-mono font-bold text-slate-500 uppercase">{tp('age')}</span>
                          <span className={`text-xs font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{displayDetails?.age || currentUser.age}</span>
                        </div>
                      )}
                      {(displayDetails?.gender || currentUser.gender) && (
                        <div className={`p-4 rounded-xl border flex flex-col gap-1 ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                          <span className="text-[8px] font-mono font-bold text-slate-500 uppercase">{tp('gender')}</span>
                          <span className={`text-xs font-semibold truncate ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{displayDetails?.gender || currentUser.gender}</span>
                        </div>
                      )}
                    </div>

                    {/* Operational telemetry warnings */}
                    <div className={`p-4 rounded-xl border text-[11px] leading-relaxed font-mono ${isDark ? 'bg-black/40 border-emerald-500/20 text-emerald-400/90' : 'bg-emerald-50/50 border-emerald-200 text-emerald-700'}`}>
                      ⚡ <span className="font-bold">SYSTEM STATUS: AUTHORIZED KEROX ACCESS.</span> {tp('sys_status_authorized')}
                    </div>

                    <div className="flex gap-3 justify-end pt-4 border-t border-black/5 dark:border-white/5">
                      <button 
                        onClick={() => setShowPortal(false)}
                        className={`px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-widest border transition-all ${
                          isDark ? 'bg-white/5 border-white/5 hover:bg-white/10 text-slate-200' : 'bg-black/5 border-transparent hover:bg-black/10 text-slate-800'
                        }`}
                      >
                        {tp('btn_dismiss')}
                      </button>
                      <button 
                        onClick={handleLogOut}
                        className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg shadow-red-500/20 flex items-center gap-2 transition-all"
                      >
                        <LogOut size={13} />
                        {tp('btn_disconnect')}
                      </button>
                    </div>
                  </div>

                ) : (
                  /* LOGIN & REGISTER SELECTION (DISCONNECTED STATE) */
                  <div className="flex flex-col gap-5">
                    
                    {/* Inner tab switcher */}
                    <div className="grid grid-cols-2 p-1 bg-black/25 rounded-xl border border-white/5">
                      <button 
                        onClick={() => {
                          setTab('login');
                          setErrorMsg('');
                        }}
                        className={`py-2 text-[10px] font-bold uppercase tracking-widest rounded-lg flex items-center justify-center gap-2 transition-all ${
                          tab === 'login' 
                            ? 'bg-[#ef4444] text-white shadow-lg shadow-red-500/20' 
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <LogIn size={12} />
                        {tp('btn_agent_signin')}
                      </button>
                      <button 
                        onClick={() => {
                          setTab('register');
                          setErrorMsg('');
                        }}
                        className={`py-2 text-[10px] font-bold uppercase tracking-widest rounded-lg flex items-center justify-center gap-2 transition-all ${
                          tab === 'register' 
                            ? 'bg-[#ef4444] text-white shadow-lg shadow-red-500/20' 
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <UserPlus size={12} />
                        {tp('btn_new_enlistment')}
                      </button>
                    </div>

                    {/* Feedbacks */}
                    {errorMsg && (
                      <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-500 font-mono text-[10px] rounded-xl flex items-center gap-2">
                        <Lock size={12} className="shrink-0 animate-bounce" />
                        <span>{errorMsg}</span>
                      </div>
                    )}
                    {successMsg && (
                      <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[10px] rounded-xl flex items-center gap-2">
                        <Check size={12} className="shrink-0 animate-pulse" />
                        <span>{successMsg}</span>
                      </div>
                    )}

                    {tab === 'login' ? (
                      /* LOGIN COMPONENT FORM */
                      <form onSubmit={handleLogin} className="flex flex-col gap-4">
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] font-mono font-bold uppercase text-slate-500">
                            {tp('label_username')}
                          </label>
                          <div className="relative">
                            <span className="absolute left-3.5 top-3.5 text-slate-500 font-mono text-xs select-none">@</span>
                            <input 
                              type="text" 
                              value={loginUser}
                              onChange={(e) => setLoginUser(e.target.value)}
                              placeholder="KEROXEA"
                              className={`w-full pl-8 pr-4 py-2.5 rounded-xl border text-xs focus:ring-1 focus:ring-red-500 focus:outline-none transition-all ${
                                isDark 
                                  ? 'bg-[#080812] border-white/5 text-white placeholder-slate-650 focus:border-red-500/50' 
                                  : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-red-500/50'
                              }`} 
                              required
                            />
                          </div>
                        </div>

                        <div className="flex flex-col gap-1">
                          <div className="flex justify-between items-center bg-transparent">
                            <label className="text-[9px] font-mono font-bold uppercase text-slate-500">
                              {tp('label_password')}
                            </label>
                            <span className="text-[8px] font-mono text-slate-500 uppercase select-none leading-none">
                              {tp('preset_keys')}
                            </span>
                          </div>
                          <div className="relative">
                            <Key className="absolute left-3 top-3 text-slate-550" size={14} />
                            <input 
                              type="password" 
                              value={loginPass}
                              onChange={(e) => setLoginPass(e.target.value)}
                              placeholder="••••••••"
                              className={`w-full pl-9 pr-4 py-2.5 rounded-xl border text-xs focus:ring-1 focus:ring-red-500 focus:outline-none transition-all ${
                                isDark 
                                  ? 'bg-[#080812] border-white/5 text-white placeholder-slate-650 focus:border-red-500/50' 
                                  : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-red-500/50'
                              }`}
                              required
                            />
                          </div>
                        </div>

                        <div className={`p-3.5 rounded-2xl border text-[10px] leading-relaxed font-mono ${isDark ? 'bg-white/[0.01] border-white/5 text-slate-450' : 'bg-slate-50 border-slate-100 text-slate-600'}`}>
                          ℹ️ {tp('info_registry')}
                        </div>

                        <button 
                          type="submit"
                          disabled={successMsg !== ''}
                          className="w-full py-3 mt-2 bg-gradient-to-br from-red-650 to-rose-600 hover:from-red-600 hover:to-rose-500 text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg shadow-red-500/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                        >
                          <LogIn size={14} />
                          {tp('btn_establish')}
                        </button>
                      </form>
                    ) : (
                      /* REGISTER FORM COMPONENT */
                      <form onSubmit={handleRegister} className="flex flex-col gap-4">
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div className="flex flex-col gap-1">
                            <label className="text-[9px] font-mono font-bold uppercase text-slate-500">
                              {tp('label_username')}
                            </label>
                            <div className="relative">
                              <input 
                                type="text" 
                                value={regUser}
                                onChange={(e) => setRegUser(e.target.value)}
                                placeholder="KEROXEA"
                                maxLength={16}
                                className={`w-full pl-4 pr-10 py-2.5 rounded-xl border text-xs focus:ring-1 focus:ring-red-500 focus:outline-none transition-all ${
                                  isDark 
                                    ? 'bg-[#080812] border-white/5 text-white placeholder-slate-650 focus:border-red-500/50' 
                                    : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-red-500/50'
                                }`} 
                                required
                              />
                              {regUser.trim().length > 0 && (
                                <div className="absolute right-3 top-2.5 flex items-center justify-center">
                                  {(() => {
                                    const nameLower = regUser.trim().toLowerCase();
                                    const isTooShort = regUser.trim().length < 3;
                                    const isDup = DEFAULT_USERS.some(u => u.username.toLowerCase() === nameLower) ||
                                                  userRegistry.some(u => u.username.toLowerCase() === nameLower);
                                    
                                    if (isTooShort || isDup) {
                                      return (
                                        <span className="text-red-500" title={isTooShort ? tp('min_chars') : tp('taken')}>
                                          <X size={16} />
                                        </span>
                                      );
                                    } else {
                                      return (
                                        <span className="text-emerald-500" title={tp('available')}>
                                          <Check size={16} />
                                        </span>
                                      );
                                    }
                                  })()}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="text-[9px] font-mono font-bold uppercase text-slate-500">
                              {tp('label_password')}
                            </label>
                            <input 
                              type="password" 
                              value={regPass}
                              onChange={(e) => setRegPass(e.target.value)}
                              placeholder="••••••••"
                              className={`w-full px-4 py-2.5 rounded-xl border text-xs focus:ring-1 focus:ring-red-500 focus:outline-none transition-all ${
                                isDark 
                                  ? 'bg-[#080812] border-white/5 text-white placeholder-slate-650 focus:border-red-500/50' 
                                  : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-red-500/50'
                              }`} 
                              required
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="flex flex-col gap-1">
                            <label className="text-[9px] font-mono font-bold uppercase text-slate-500">
                              {tp('age')}
                            </label>
                            <input 
                              type="number" 
                              value={regAge}
                              onChange={(e) => setRegAge(e.target.value)}
                              placeholder="25"
                              min="1"
                              max="120"
                              className={`w-full px-4 py-2.5 rounded-xl border text-xs focus:ring-1 focus:ring-red-500 focus:outline-none transition-all ${
                                isDark 
                                  ? 'bg-[#080812] border-white/5 text-white placeholder-slate-650 focus:border-red-500/50' 
                                  : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-red-500/50'
                              }`} 
                              required
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="text-[9px] font-mono font-bold uppercase text-slate-500">
                              {tp('gender')}
                            </label>
                            <select 
                              value={regGender}
                              onChange={(e) => setRegGender(e.target.value)}
                              className={`w-full px-3 py-2.5 rounded-xl border text-xs focus:ring-1 focus:ring-red-500 focus:outline-none transition-all ${
                                isDark 
                                  ? 'bg-[#080812] border-white/5 text-white focus:border-red-500/50' 
                                  : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-red-500/50'
                              }`}
                            >
                              <option value="Erkek">{tp('gender_male')}</option>
                              <option value="Kadın">{tp('gender_female')}</option>
                              <option value="Diğer / Belirtmek İstemiyorum">{tp('gender_other')}</option>
                            </select>
                          </div>
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] font-mono font-bold uppercase text-slate-500">
                            {language === 'tr' ? "Motto / Biyo (İsteğe Bağlı)" : "BIOS / MOTTO (Optional)"}
                          </label>
                          <input 
                            type="text" 
                            value={regBio}
                            onChange={(e) => setRegBio(e.target.value)}
                            placeholder={tp('placeholder_bio')}
                            className={`w-full px-4 py-2.5 rounded-xl border text-xs focus:ring-1 focus:ring-red-500 focus:outline-none transition-all ${
                              isDark 
                                ? 'bg-[#080812] border-white/5 text-white placeholder-slate-650 focus:border-red-500/50' 
                                : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-red-500/50'
                            }`}
                          />
                        </div>

                        <button 
                          type="submit"
                          className="w-full py-3 mt-2 bg-gradient-to-br from-red-650 to-rose-600 hover:from-red-600 hover:to-rose-500 text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg shadow-red-500/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                        >
                          <UserPlus size={14} />
                          {tp('btn_register_entry')}
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

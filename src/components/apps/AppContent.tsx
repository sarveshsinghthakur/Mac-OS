import { useWindowStore } from '@/store/windowStore';
import { useSystemStore } from '@/store/systemStore';
import { AppId } from '@/types';
import { cn } from '@/utils';
import { motion } from 'framer-motion';
import { Finder } from './Finder';
import { Calculator } from './Calculator';
import { SystemSettings } from './SystemSettings';
import { TextEdit } from './TextEdit';
import { Preview } from './Preview';
import { Notes } from './Notes';
import { Calendar } from './Calendar';
import { Reminders } from './Reminders';
import { Mail } from './Mail';
import { Messages } from './Messages';
import { Safari } from './Safari';
import { Terminal } from './Terminal';
import { Music } from './Music';
import { Photos } from './Photos';
import { Maps } from './Maps';
import { Weather } from './Weather';
import { Contacts } from './Contacts';
import { ActivityMonitor } from './ActivityMonitor';
import { AppStore } from './AppStore';
import { Chess } from './Chess';
import { Books } from './Books';
import { Podcasts } from './Podcasts';
import { FaceTime } from './FaceTime';
import { VoiceMemos } from './VoiceMemos';
import { Trash } from './Trash';
import { AboutThisMac } from './AboutThisMac';

interface AppContentProps {
  appId: AppId;
  windowId: string;
}

const AppPlaceholder: React.FC<{ appId: string }> = ({ appId }) => {
  return (
    <div className="w-full h-full flex items-center justify-center bg-white dark:bg-[#1E1E20] text-gray-500">
      <div className="text-center">
        <div className="text-4xl mb-2">⚙️</div>
        <div>Coming soon: {appId}</div>
      </div>
    </div>
  );
};

export const AppContent: React.FC<AppContentProps> = ({ appId, windowId }) => {
  switch (appId) {
    case 'finder':
      return <Finder windowId={windowId} />;
    case 'trash':
      return <Trash windowId={windowId} />;
    case 'calculator':
      return <Calculator />;
    case 'system-settings':
      return <SystemSettings />;
    case 'textedit':
      return <TextEdit windowId={windowId} />;
    case 'preview':
      return <Preview windowId={windowId} />;
    case 'notes':
      return <Notes windowId={windowId} />;
    case 'calendar':
      return <Calendar />;
    case 'reminders':
      return <Reminders />;
    case 'mail':
      return <Mail />;
    case 'messages':
      return <Messages />;
    case 'safari':
      return <Safari windowId={windowId} />;
    case 'terminal':
      return <Terminal />;
    case 'music':
      return <Music windowId={windowId} />;
    case 'photos':
      return <Photos windowId={windowId} />;
    case 'maps':
      return <Maps />;
    case 'weather':
      return <Weather />;
    case 'contacts':
      return <Contacts />;
    case 'activity-monitor':
      return <ActivityMonitor />;
    case 'app-store':
      return <AppStore />;
    case 'chess':
      return <Chess />;
    case 'books':
      return <Books />;
    case 'podcasts':
      return <Podcasts />;
    case 'facetime':
      return <FaceTime />;
    case 'voice-memos':
      return <VoiceMemos />;
    case 'about-this-mac':
      return <AboutThisMac />;
    default:
      return <AppPlaceholder appId={appId} />;
  }
};

import React from 'react';
import { 
  BarChart3, FileText, Image, Video, 
  Upload, Download, AlertCircle, CheckCircle,
  Clock, XCircle, Hash
} from 'lucide-react';
import classNames from 'classnames';

const StatCard = ({ icon: Icon, label, value, color = 'blue', change }) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    green: 'bg-green-50 text-green-700 border-green-200',
    red: 'bg-red-50 text-red-700 border-red-200',
    yellow: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    purple: 'bg-purple-50 text-purple-700 border-purple-200',
    pink: 'bg-pink-50 text-pink-700 border-pink-200',
  };

  return (
    <div className={classNames(
      "clay-card p-4 border-l-4 flex items-center gap-4",
      colorClasses[color]
    )}>
      <div className="p-2 rounded-full bg-white/50">
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1">
        <div className="text-sm text-text-secondary">{label}</div>
        <div className="text-2xl font-bold">{value}</div>
        {change && (
          <div className={`text-xs ${change > 0 ? 'text-green-600' : 'text-red-600'}`}>
            {change > 0 ? '+' : ''}{change}%
          </div>
        )}
      </div>
    </div>
  );
};

const TaskStats = ({ stats }) => {
  const {
    total = 0,
    pending = 0,
    running = 0,
    success = 0,
    fail = 0,
    hasMainImage = 0,
    hasVideo = 0,
    hasGridImage = 0,
  } = stats || {};

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4 mb-6">
      <StatCard
        icon={Hash}
        label="总任务数"
        value={total}
        color="blue"
      />
      
      <StatCard
        icon={Clock}
        label="待处理"
        value={pending}
        color="yellow"
      />
      
      <StatCard
        icon={AlertCircle}
        label="进行中"
        value={running}
        color="purple"
      />
      
      <StatCard
        icon={CheckCircle}
        label="已完成"
        value={success}
        color="green"
      />
      
      <StatCard
        icon={XCircle}
        label="失败"
        value={fail}
        color="red"
      />
      
      <StatCard
        icon={Image}
        label="有主图"
        value={hasMainImage}
        color="pink"
      />
      
      <StatCard
        icon={FileText}
        label="有宫格图"
        value={hasGridImage}
        color="blue"
      />
      
      <StatCard
        icon={Video}
        label="有视频"
        value={hasVideo}
        color="green"
      />
    </div>
  );
};

export default TaskStats;
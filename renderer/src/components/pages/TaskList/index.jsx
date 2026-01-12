import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Search, Filter, Download, Upload, Trash2, 
  Copy, RefreshCw, CheckSquare, Square, 
  ChevronLeft, ChevronRight, Plus,
  FileSpreadsheet,
  Edit2,
  X
} from 'lucide-react';
import { useTaskStore } from '../../../stores/useTaskStore';
import ClayButton from '../../ClayButton';
import * as XLSX from 'xlsx';
import './TaskList.css';

const TaskList = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editingCell, setEditingCell] = useState(null); // { taskId, field }
  const [editValue, setEditValue] = useState('');
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const fileInputRef = useRef(null);
  
  const {
    tasks,
    selectedTasks,
    getFilteredTasks,
    getTaskStats,
    toggleSelectTask,
    selectAll,
    deselectAll,
    updateTask,
    deleteTasks,
    addTasks,
    setFilter,
    pagination,
    setPage,
    setPageSize,
  } = useTaskStore();

  // 应用筛选
  useEffect(() => {
    setFilter('status', statusFilter);
  }, [statusFilter, setFilter]);

  useEffect(() => {
    setFilter('search', searchQuery);
  }, [searchQuery, setFilter]);

  // 获取筛选和分页后的任务
  const filteredTasks = useMemo(() => getFilteredTasks(), [tasks, searchQuery, statusFilter]);
  const stats = useMemo(() => getTaskStats(), [tasks]);
  
  const paginatedTasks = useMemo(() => {
    const start = (pagination.page - 1) * pagination.pageSize;
    const end = start + pagination.pageSize;
    return filteredTasks.slice(start, end);
  }, [filteredTasks, pagination.page, pagination.pageSize]);

  const totalPages = Math.ceil(filteredTasks.length / pagination.pageSize);

  // 处理全选
  const handleSelectAll = () => {
    if (selectedTasks.size === paginatedTasks.length) {
      deselectAll();
    } else {
      selectAll();
    }
  };

  // 双击单元格打开弹窗编辑
  const handleCellDoubleClick = (task, field) => {
    // 不可编辑的字段
    const nonEditableFields = ['productId', 'status', 'gridImage', 'mainImageDownloadStatus', 'videoDownloadStatus'];
    if (nonEditableFields.includes(field)) return;
    
    setEditingCell({ taskId: task.id, field, taskName: task.productName });
    setEditValue(task[field] || '');
  };

  // 保存编辑
  const handleSaveEdit = () => {
    if (editingCell) {
      updateTask(editingCell.taskId, { [editingCell.field]: editValue });
      setEditingCell(null);
      setEditValue('');
    }
  };

  // 取消编辑
  const handleCancelEdit = () => {
    setEditingCell(null);
    setEditValue('');
  };

  // 快捷键处理
  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      handleCancelEdit();
    } else if (e.ctrlKey && e.key === 'Enter') {
      handleSaveEdit();
    }
  };

  // 导出为JSON
  const handleExportJSON = () => {
    const dataStr = JSON.stringify(tasks, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tasks_export_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // 导出为CSV
  const handleExportCSV = () => {
    if (tasks.length === 0) {
      alert('暂无数据可导出');
      return;
    }

    // CSV头部
    const headers = columns.map(col => col.label).join(',');
    
    // CSV数据行
    const rows = tasks.map(task => {
      return columns.map(col => {
        const value = task[col.key] || '';
        // 处理包含逗号和换行的字段
        const escaped = String(value).replace(/"/g, '""');
        return `"${escaped}"`;
      }).join(',');
    }).join('\n');

    const csvContent = `\ufeff${headers}\n${rows}`; // \ufeff 是BOM，用于Excel正确识别UTF-8
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tasks_export_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // 导出为Excel
  const handleExportExcel = () => {
    if (tasks.length === 0) {
      alert('暂无数据可导出');
      return;
    }

    // 准备数据（表头 + 数据行）
    const headers = columns.map(col => col.label);
    const rows = tasks.map(task => 
      columns.map(col => task[col.key] || '')
    );
    const data = [headers, ...rows];

    // 创建worksheet
    const worksheet = XLSX.utils.aoa_to_sheet(data);
    
    // 设置列宽
    const colWidths = columns.map(col => ({
      wch: col.width ? parseInt(col.width) / 8 : 15
    }));
    worksheet['!cols'] = colWidths;

    // 创建workbook
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, '任务列表');

    // 导出文件
    XLSX.writeFile(workbook, `tasks_export_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  // 导入文件
  const handleImportFile = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const fileExt = file.name.split('.').pop().toLowerCase();
    
    if (fileExt === 'json') {
      handleImportJSON(file);
    } else if (fileExt === 'csv') {
      handleImportCSV(file);
    } else if (fileExt === 'xlsx' || fileExt === 'xls') {
      handleImportExcel(file);
    } else {
      alert('不支持的文件格式，请使用JSON、CSV或Excel文件');
    }
    
    // 清空输入，允许重复导入同一文件
    event.target.value = '';
  };

  // 导入JSON
  const handleImportJSON = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedTasks = JSON.parse(e.target.result);
        if (!Array.isArray(importedTasks)) {
          throw new Error('JSON文件格式错误，应该是任务数组');
        }

        let newCount = 0;
        let updateCount = 0;
        
        importedTasks.forEach(task => {
          const exists = tasks.find(t => t.productId === task.productId);
          if (exists) {
            updateCount++;
          } else {
            newCount++;
          }
        });

        addTasks(importedTasks);
        setImportResult({
          success: true,
          message: `导入成功！新增 ${newCount} 条，更新 ${updateCount} 条`,
          newCount,
          updateCount,
        });
        setShowImportDialog(true);
      } catch (error) {
        setImportResult({
          success: false,
          message: `导入失败：${error.message}`,
        });
        setShowImportDialog(true);
      }
    };
    reader.readAsText(file);
  };

  // 导入CSV
  const handleImportCSV = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        const lines = text.split('\n').filter(line => line.trim());
          
        if (lines.length < 2) {
          throw new Error('CSV文件为空或格式错误');
        }
  
        // 解析头部
        const headers = parseCSVLine(lines[0]);
        const fieldMap = {};
        const identifiedFields = [];
  
        headers.forEach((header, index) => {
          const fieldKey = identifyColumn(header);
          if (fieldKey) {
            fieldMap[index] = fieldKey;
            identifiedFields.push(`${header} \u2192 ${fieldLabels[fieldKey]}`);
          }
        });
  
        if (Object.keys(fieldMap).length === 0) {
          throw new Error('未识别到任何有效字段，请检查CSV文件头部');
        }
  
        // 解析数据行
        const importedTasks = [];
        for (let i = 1; i < lines.length; i++) {
          const values = parseCSVLine(lines[i]);
          const task = {
            id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          };
  
          Object.entries(fieldMap).forEach(([index, fieldKey]) => {
            if (values[index]) {
              task[fieldKey] = values[index].trim();
            }
          });
  
          // 必须有productId或productName
          if (task.productId || task.productName) {
            importedTasks.push(task);
          }
        }
  
        if (importedTasks.length === 0) {
          throw new Error('没有解析到有效数据');
        }
  
        let newCount = 0;
        let updateCount = 0;
          
        importedTasks.forEach(task => {
          const exists = tasks.find(t => 
            (task.productId && t.productId === task.productId) ||
            (task.productName && t.productName === task.productName)
          );
          if (exists) {
            updateCount++;
          } else {
            newCount++;
          }
        });
  
        addTasks(importedTasks);
        setImportResult({
          success: true,
          message: `导入成功！新增 ${newCount} 条，更新 ${updateCount} 条`,
          newCount,
          updateCount,
          identifiedFields,
        });
        setShowImportDialog(true);
      } catch (error) {
        setImportResult({
          success: false,
          message: `导入失败：${error.message}`,
        });
        setShowImportDialog(true);
      }
    };
    reader.readAsText(file, 'UTF-8');
  };
  
  // 导入Excel
  const handleImportExcel = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        // 读取Excel文件
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
          
        // 获取第一个工作表
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
          
        // 转换为JSON（保留原始头部）
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
          
        if (jsonData.length < 2) {
          throw new Error('Excel文件为空或格式错误');
        }
  
        // 解析头部
        const headers = jsonData[0];
        const fieldMap = {};
        const identifiedFields = [];
  
        headers.forEach((header, index) => {
          if (!header) return;
          const fieldKey = identifyColumn(String(header));
          if (fieldKey) {
            fieldMap[index] = fieldKey;
            identifiedFields.push(`${header} \u2192 ${fieldLabels[fieldKey]}`);
          }
        });
  
        if (Object.keys(fieldMap).length === 0) {
          throw new Error('未识别到任何有效字段，请检查Excel文件头部');
        }
  
        // 解析数据行
        const importedTasks = [];
        for (let i = 1; i < jsonData.length; i++) {
          const row = jsonData[i];
          if (!row || row.length === 0) continue;
            
          const task = {
            id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          };
  
          Object.entries(fieldMap).forEach(([index, fieldKey]) => {
            const value = row[index];
            if (value !== undefined && value !== null && value !== '') {
              task[fieldKey] = String(value).trim();
            }
          });
  
          // 必须有productId或productName
          if (task.productId || task.productName) {
            importedTasks.push(task);
          }
        }
  
        if (importedTasks.length === 0) {
          throw new Error('没有解析到有效数据');
        }
  
        let newCount = 0;
        let updateCount = 0;
          
        importedTasks.forEach(task => {
          const exists = tasks.find(t => 
            (task.productId && t.productId === task.productId) ||
            (task.productName && t.productName === task.productName)
          );
          if (exists) {
            updateCount++;
          } else {
            newCount++;
          }
        });
  
        addTasks(importedTasks);
        setImportResult({
          success: true,
          message: `导入成功！新增 ${newCount} 条，更新 ${updateCount} 条`,
          newCount,
          updateCount,
          identifiedFields,
        });
        setShowImportDialog(true);
      } catch (error) {
        setImportResult({
          success: false,
          message: `导入失败：${error.message}`,
        });
        setShowImportDialog(true);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  // 解析CSV行（处理引号内的逗号）
  const parseCSVLine = (line) => {
    const result = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current);
    
    return result.map(val => val.replace(/^"|"$/g, '').trim());
  };

  // 删除选中任务
  const handleDeleteSelected = () => {
    if (selectedTasks.size === 0) return;
    if (window.confirm(`确定要删除选中的 ${selectedTasks.size} 个任务吗？`)) {
      deleteTasks(Array.from(selectedTasks));
    }
  };

  // 添加示例数据
  const handleAddSampleData = () => {
    const sampleTasks = [
      {
        id: 'task_001',
        productId: 'P001',
        productName: '智能手表',
        mainImageUrl: 'https://example.com/images/watch.jpg',
        mainImageDownloadStatus: 'success',
        videoTitle: '智能手表宣传视频',
        sellingPoints: '健康监测、运动记录、长续航、多种运动模式',
        character: '年轻职场白领',
        scene: '健身房、办公室',
        gridStoryboard: '1.产品特写 2.佩戴展示 3.功能演示 4.场景应用',
        videoStoryboard: '开场展示产品外观 -> 佩戴体验 -> 功能演示 -> 用户评价 -> 结尾号召',
        gridImage: 'generated',
        imageCdnUrl: 'https://cdn.example.com/grid_001.jpg',
        videoId: 'V20240108001',
        videoUrl: 'https://example.com/videos/watch_promo.mp4',
        videoDownloadStatus: 'success',
        status: 'success',
      },
      {
        id: 'task_002',
        productId: 'P002',
        productName: '无线耳机',
        mainImageUrl: 'https://example.com/images/earbuds.jpg',
        mainImageDownloadStatus: 'pending',
        videoTitle: '无线耳机广告',
        sellingPoints: '主动降噪、HiFi音质、舒适佩戴、长续航28小时',
        character: '音乐爱好者',
        scene: '通勤、运动、居家',
        gridStoryboard: '1.产品全景 2.佩戴效果 3.音质体验 4.续航展示',
        videoStoryboard: '开箱展示 -> 佩戴体验 -> 降噪对比 -> 音质测试 -> 购买链接',
        gridImage: '',
        imageCdnUrl: '',
        videoId: '',
        videoUrl: '',
        videoDownloadStatus: 'pending',
        status: 'running',
      },
      {
        id: 'task_003',
        productId: 'P003',
        productName: '笔记本电脑',
        mainImageUrl: 'https://example.com/images/laptop.jpg',
        mainImageDownloadStatus: 'success',
        videoTitle: '笔记本电脑产品介绍',
        sellingPoints: '轻薄便携、性能强劲、14英寸全面屏、快速充电',
        character: '大学生、创业者',
        scene: '图书馆、咖啡厅、家庭办公',
        gridStoryboard: '1.外观展示 2.性能测试 3.便携性 4.多场景应用',
        videoStoryboard: '产品外观 -> 性能跑分 -> 便携展示 -> 实际使用场景 -> CTA',
        gridImage: '',
        imageCdnUrl: '',
        videoId: '',
        videoUrl: '',
        videoDownloadStatus: 'pending',
        status: 'pending',
      },
    ];
    addTasks(sampleTasks);
  };

  // 列名映射规则（支持多种变体）
  const columnMapping = {
    'productId': ['商品ID', '商品id', 'ID', 'id', 'productId', 'product_id'],
    'productName': ['商品名', '商品名字', 'productName', 'product_name', '名称'],
    'mainImageUrl': ['主图URL', '图片链接', 'mainImageUrl', 'main_image_url', 'imageUrl'],
    'mainImageDownloadStatus': ['主图下载状态', '主图下载', 'mainImageDownloadStatus'],
    'videoTitle': ['标题', '视频标题', 'videoTitle', 'video_title', 'title'],
    'sellingPoints': ['提炼卖点', '1号 生成商品信息.输出结果', 'sellingPoints', 'selling_points'],
    'character': ['角色', 'character', '人物'],
    'scene': ['场景', 'scene'],
    'gridStoryboard': ['宫格分镜', '宫格提示词.结果', 'gridStoryboard', 'grid_storyboard'],
    'videoStoryboard': ['视频分镜', '无出境脚本1.输出结果', 'videoStoryboard', 'video_storyboard'],
    'gridImage': ['宫格图', 'gridImage', 'grid_image'],
    'imageCdnUrl': ['图床URL', 'imageCdnUrl', 'image_cdn_url', 'cdnUrl'],
    'videoId': ['Video_ID', '任务ID', 'videoId', 'video_id'],
    'videoUrl': ['Video_URL', '视频连接', 'videoUrl', 'video_url'],
    'videoDownloadStatus': ['下载状态', 'videoDownloadStatus', 'video_download_status'],
    'status': ['状态', '任务状态', 'status'],
  };

  // 智能列识别
  const identifyColumn = (headerName) => {
    const normalized = headerName.trim();
    for (const [fieldKey, variants] of Object.entries(columnMapping)) {
      if (variants.some(variant => 
        variant.toLowerCase() === normalized.toLowerCase() ||
        normalized.toLowerCase().includes(variant.toLowerCase())
      )) {
        return fieldKey;
      }
    }
    return null;
  };

  // 字段名中文映射
  const fieldLabels = {
    productId: 'ID',
    productName: '商品名',
    mainImageUrl: '主图URL',
    mainImageDownloadStatus: '主图下载状态',
    videoTitle: '标题',
    sellingPoints: '提炼卖点',
    character: '角色',
    scene: '场景',
    gridStoryboard: '宫格分镜',
    videoStoryboard: '视频分镜',
    gridImage: '宫格图',
    imageCdnUrl: '图床URL',
    videoId: 'Video_ID',
    videoUrl: 'Video_URL',
    videoDownloadStatus: '下载状态',
    status: '任务状态',
  };

  // 表格列定义（16列）
  const columns = [
    { key: 'productId', label: 'ID', width: '100px' },
    { key: 'productName', label: '商品名', width: '120px' },
    { key: 'mainImageUrl', label: '主图URL', width: '150px' },
    { key: 'mainImageDownloadStatus', label: '主图下载', width: '100px' },
    { key: 'videoTitle', label: '标题', width: '150px' },
    { key: 'sellingPoints', label: '提炼卖点', width: '200px' },
    { key: 'character', label: '角色', width: '100px' },
    { key: 'scene', label: '场景', width: '100px' },
    { key: 'gridStoryboard', label: '宫格分镜', width: '150px' },
    { key: 'videoStoryboard', label: '视频分镜', width: '150px' },
    { key: 'gridImage', label: '宫格图', width: '100px' },
    { key: 'imageCdnUrl', label: '图床URL', width: '150px' },
    { key: 'videoId', label: 'Video_ID', width: '120px' },
    { key: 'videoUrl', label: 'Video_URL', width: '150px' },
    { key: 'videoDownloadStatus', label: '下载状态', width: '100px' },
    { key: 'status', label: '任务状态', width: '100px' },
  ];

  return (
    <div className="task-list-page" style={{ padding: '20px' }}>
      {/* 头部 */}
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '10px' }}>任务列表</h1>
        <p style={{ color: '#666' }}>所有任务的统一数据展示中心</p>
      </div>

      {/* 11项统计指标 */}
      <div style={{ 
        padding: '12px 20px', 
        marginBottom: '20px',
        background: 'linear-gradient(135deg, #2C3E50 0%, #34495E 100%)',
        borderRadius: '12px',
        color: 'white',
        fontSize: '13px',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '20px',
        alignItems: 'center',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ opacity: 0.9 }}>共</span>
          <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#3498db' }}>{stats.total}</span>
          <span style={{ opacity: 0.9 }}>条任务</span>
        </div>
        <span style={{ opacity: 0.3 }}>|</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ opacity: 0.9 }}>标题任务</span>
          <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#3498db' }}>{stats.withVideoTitle || 0}</span>
        </div>
        <span style={{ opacity: 0.3 }}>|</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ opacity: 0.9 }}>主图下载</span>
          <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#3498db' }}>{stats.mainImageDownloaded || 0}</span>
        </div>
        <span style={{ opacity: 0.3 }}>|</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ opacity: 0.9 }}>卖点任务</span>
          <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#3498db' }}>{stats.withSellingPoints || 0}</span>
        </div>
        <span style={{ opacity: 0.3 }}>|</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ opacity: 0.9 }}>宫格分镜</span>
          <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#3498db' }}>{stats.withGridStoryboard || 0}</span>
        </div>
        <span style={{ opacity: 0.3 }}>|</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ opacity: 0.9 }}>视频分镜</span>
          <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#3498db' }}>{stats.withVideoStoryboard || 0}</span>
        </div>
        <span style={{ opacity: 0.3 }}>|</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ opacity: 0.9 }}>宫格图</span>
          <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#3498db' }}>{stats.gridImageGenerated || 0}</span>
        </div>
        <span style={{ opacity: 0.3 }}>|</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ opacity: 0.9 }}>图床任务</span>
          <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#3498db' }}>{stats.imageCdnUploaded || 0}</span>
        </div>
        <span style={{ opacity: 0.3 }}>|</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ opacity: 0.9 }}>Video_ID</span>
          <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#3498db' }}>{stats.withVideoId || 0}</span>
        </div>
        <span style={{ opacity: 0.3 }}>|</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ opacity: 0.9 }}>Video_URL</span>
          <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#3498db' }}>{stats.withVideoUrl || 0}</span>
        </div>
        <span style={{ opacity: 0.3 }}>|</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ opacity: 0.9 }}>Video下载</span>
          <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#3498db' }}>{stats.videoDownloaded || 0}</span>
        </div>
      </div>

      {/* 操作栏 */}
      <div className="clay-card" style={{ padding: '16px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          {/* 搜索 */}
          <div style={{ flex: '1', minWidth: '200px', maxWidth: '400px' }}>
            <div style={{ position: 'relative' }}>
              <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', width: '16px', height: '16px', color: 'var(--text-secondary)' }} />
              <input
                type="text"
                className="clay-input"
                placeholder="搜索产品名称、ID、标题..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ paddingLeft: '36px', width: '100%' }}
              />
            </div>
          </div>

          {/* 状态筛选 */}
          <select
            className="clay-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ minWidth: '120px' }}
          >
            <option value="all">全部状态</option>
            <option value="pending">待处理</option>
            <option value="running">进行中</option>
            <option value="success">已完成</option>
            <option value="fail">失败</option>
          </select>

          {/* 操作按钮 */}
          <ClayButton variant="primary" size="small" onClick={handleAddSampleData} leftIcon={Plus}>
            添加示例数据
          </ClayButton>
          <ClayButton 
            variant="secondary" 
            size="small" 
            onClick={() => fileInputRef.current?.click()}
            leftIcon={Upload}
          >
            导入
          </ClayButton>
          <ClayButton 
            variant="secondary" 
            size="small" 
            onClick={handleExportJSON}
            disabled={tasks.length === 0}
            leftIcon={Download}
          >
            导出JSON
          </ClayButton>
          <ClayButton 
            variant="secondary" 
            size="small" 
            onClick={handleExportCSV}
            disabled={tasks.length === 0}
            leftIcon={Download}
          >
            导出CSV
          </ClayButton>
          <ClayButton 
            variant="secondary" 
            size="small" 
            onClick={handleExportExcel}
            disabled={tasks.length === 0}
            leftIcon={Download}
          >
            导出Excel
          </ClayButton>
          <ClayButton 
            variant="warning" 
            size="small" 
            onClick={handleDeleteSelected}
            disabled={selectedTasks.size === 0}
            leftIcon={Trash2}
          >
            删除选中 ({selectedTasks.size})
          </ClayButton>
          
          {/* 隐藏的文件输入 */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.csv,.xlsx,.xls"
            onChange={handleImportFile}
            style={{ display: 'none' }}
          />
        </div>
      </div>

      {/* 数据表格 */}
      <div className="clay-card" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="clay-table" style={{ width: '100%', minWidth: '800px' }}>
            <thead>
              <tr>
                <th style={{ width: '50px', padding: '12px' }}>
                  <input
                    type="checkbox"
                    className="clay-checkbox"
                    checked={paginatedTasks.length > 0 && selectedTasks.size === paginatedTasks.length}
                    onChange={handleSelectAll}
                  />
                </th>
                {columns.map(col => (
                  <th key={col.key} style={{ width: col.width, padding: '12px', textAlign: 'left' }}>
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginatedTasks.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 1} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                    <FileSpreadsheet style={{ width: '48px', height: '48px', margin: '0 auto 12px', opacity: 0.5 }} />
                    <div>暂无任务数据，点击"添加示例数据"开始</div>
                  </td>
                </tr>
              ) : (
                paginatedTasks.map(task => (
                  <tr key={task.id} style={{ borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                    <td style={{ padding: '12px' }}>
                      <input
                        type="checkbox"
                        className="clay-checkbox"
                        checked={selectedTasks.has(task.id)}
                        onChange={() => toggleSelectTask(task.id)}
                      />
                    </td>
                    {columns.map(col => {
                      const isNonEditable = ['productId', 'status', 'gridImage', 'mainImageDownloadStatus', 'videoDownloadStatus'].includes(col.key);
                      return (
                        <td
                          key={col.key}
                          style={{ 
                            padding: '12px', 
                            cursor: isNonEditable ? 'default' : 'pointer',
                            position: 'relative'
                          }}
                          onDoubleClick={() => handleCellDoubleClick(task, col.key)}
                          title={isNonEditable ? '' : '双击编辑'}
                        >
                          <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {task[col.key] || '-'}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* 分页 */}
        {totalPages > 1 && (
          <div style={{ padding: '16px', borderTop: '1px solid rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
              共 {filteredTasks.length} 条记录，第 {pagination.page}/{totalPages} 页
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <ClayButton
                variant="ghost"
                size="small"
                onClick={() => setPage(pagination.page - 1)}
                disabled={pagination.page === 1}
                leftIcon={ChevronLeft}
              >
                上一页
              </ClayButton>
              <ClayButton
                variant="ghost"
                size="small"
                onClick={() => setPage(pagination.page + 1)}
                disabled={pagination.page >= totalPages}
                rightIcon={ChevronRight}
              >
                下一页
              </ClayButton>
            </div>
          </div>
        )}
      </div>

      {/* 弹窗编辑模式 */}
      {editingCell && (
        <div 
          className="edit-modal-overlay"
          onClick={(e) => {
            if (e.target.className === 'edit-modal-overlay') {
              handleCancelEdit();
            }
          }}
          onKeyDown={handleKeyDown}
        >
          <div className="edit-modal">
            {/* 弹窗头部 */}
            <div className="edit-modal-header">
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '4px' }}>
                  编辑任务 #{editingCell.taskId.slice(-6)}
                </h3>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  {editingCell.taskName || '未命名任务'}
                </p>
              </div>
              <button
                onClick={handleCancelEdit}
                className="clay-button-ghost"
                style={{ padding: '8px', borderRadius: '8px' }}
              >
                <X style={{ width: '20px', height: '20px' }} />
              </button>
            </div>

            {/* 弹窗内容 */}
            <div className="edit-modal-body">
              <label style={{ 
                display: 'block', 
                fontSize: '14px', 
                fontWeight: '600', 
                marginBottom: '8px',
                color: 'var(--text-primary)'
              }}>
                {fieldLabels[editingCell.field] || editingCell.field}
              </label>
              <textarea
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onKeyDown={handleKeyDown}
                autoFocus
                style={{
                  width: '100%',
                  minHeight: '150px',
                  padding: '12px',
                  fontSize: '14px',
                  border: '2px solid var(--primary-coral)',
                  borderRadius: '12px',
                  resize: 'vertical',
                  fontFamily: 'inherit',
                  outline: 'none',
                  backgroundColor: 'white',
                }}
                onFocus={(e) => e.target.select()}
              />
              <div style={{ 
                marginTop: '8px', 
                fontSize: '12px', 
                color: 'var(--text-secondary)',
                display: 'flex',
                gap: '16px'
              }}>
                <span>• 按 Ctrl+Enter 保存</span>
                <span>• 按 Esc 取消</span>
              </div>
            </div>

            {/* 弹窗底部按钮 */}
            <div className="edit-modal-footer">
              <ClayButton
                variant="ghost"
                onClick={handleCancelEdit}
              >
                取消
              </ClayButton>
              <ClayButton
                variant="primary"
                onClick={handleSaveEdit}
              >
                保存
              </ClayButton>
            </div>
          </div>
        </div>
      )}

      {/* 导入结果弹窗 */}
      {showImportDialog && importResult && (
        <div 
          className="edit-modal-overlay"
          onClick={(e) => {
            if (e.target.className === 'edit-modal-overlay') {
              setShowImportDialog(false);
            }
          }}
        >
          <div className="edit-modal" style={{ maxWidth: '500px' }}>
            <div className="edit-modal-header" style={{
              background: importResult.success 
                ? 'linear-gradient(135deg, #27ae60, #2ecc71)' 
                : 'linear-gradient(135deg, #e74c3c, #c0392b)'
            }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 'bold' }}>
                  {importResult.success ? '导入成功' : '导入失败'}
                </h3>
              </div>
              <button
                onClick={() => setShowImportDialog(false)}
                className="clay-button-ghost"
                style={{ padding: '8px', borderRadius: '8px' }}
              >
                <X style={{ width: '20px', height: '20px', color: 'white' }} />
              </button>
            </div>

            <div className="edit-modal-body">
              <p style={{ fontSize: '14px', marginBottom: '16px' }}>
                {importResult.message}
              </p>
              
              {importResult.success && importResult.identifiedFields && (
                <div style={{ 
                  padding: '12px', 
                  background: '#f0f0f0', 
                  borderRadius: '8px',
                  marginTop: '12px'
                }}>
                  <div style={{ fontSize: '13px', fontWeight: 'bold', marginBottom: '8px' }}>
                    识别到的字段：
                  </div>
                  <div style={{ fontSize: '12px', lineHeight: '1.6' }}>
                    {importResult.identifiedFields.map((field, idx) => (
                      <div key={idx} style={{ color: '#27ae60' }}>✓ {field}</div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="edit-modal-footer">
              <ClayButton
                variant="primary"
                onClick={() => setShowImportDialog(false)}
              >
                关闭
              </ClayButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskList;

import React, { useMemo } from 'react';
import { useTable, useRowSelect, usePagination, useSortBy } from 'react-table';
import { 
  CheckSquare, Square, Edit2, Download, 
  AlertCircle, Clock, CheckCircle, XCircle 
} from 'lucide-react';
import classNames from 'classnames';

const IndeterminateCheckbox = React.forwardRef(
  ({ indeterminate, ...rest }, ref) => {
    const defaultRef = React.useRef();
    const resolvedRef = ref || defaultRef;

    React.useEffect(() => {
      if (resolvedRef.current) {
        resolvedRef.current.indeterminate = indeterminate;
      }
    }, [resolvedRef, indeterminate]);

    return (
      <>
        <input 
          type="checkbox" 
          ref={resolvedRef} 
          className="clay-checkbox"
          {...rest} 
        />
      </>
    );
  }
);

IndeterminateCheckbox.displayName = 'IndeterminateCheckbox';

const TaskTable = ({ 
  tasks, 
  selectedTaskIds, 
  onSelectTask, 
  onSelectAll,
  onEditCell,
  onDoubleClick 
}) => {
  // 定义列
  const columns = useMemo(() => [
    {
      id: 'selection',
      width: 50,
      Header: ({ getToggleAllRowsSelectedProps }) => (
        <div className="flex justify-center">
          <IndeterminateCheckbox {...getToggleAllRowsSelectedProps()} />
        </div>
      ),
      Cell: ({ row }) => (
        <div className="flex justify-center">
          <IndeterminateCheckbox 
            checked={selectedTaskIds.has(row.original.id)}
            onChange={() => onSelectTask && onSelectTask(row.original.id)}
          />
        </div>
      ),
    },
    {
      Header: '序号',
      accessor: 'index',
      width: 60,
      Cell: ({ row }) => (
        <div className="text-center text-text-secondary">
          {row.index + 1}
        </div>
      ),
    },
    {
      Header: 'ID',
      accessor: 'productId',
      width: 100,
      Cell: ({ value }) => (
        <div className="text-xs font-mono text-text-secondary truncate" title={value}>
          {value || '-'}
        </div>
      ),
    },
    {
      Header: '商品名',
      accessor: 'productName',
      width: 150,
      Cell: ({ value }) => (
        <div className="truncate" title={value}>
          {value || '-'}
        </div>
      ),
    },
    {
      Header: '主图URL',
      accessor: 'mainImageUrl',
      width: 120,
      Cell: ({ value }) => (
        <div className="truncate text-xs" title={value}>
          {value ? (
            <span className="text-blue-600 hover:underline cursor-pointer">
              查看链接
            </span>
          ) : '未设置'}
        </div>
      ),
    },
    {
      Header: '主图下载',
      accessor: 'mainImageDownloadStatus',
      width: 100,
      Cell: ({ value }) => renderStatusBadge(value || 'pending'),
    },
    {
      Header: '标题',
      accessor: 'videoTitle',
      width: 150,
      Cell: ({ value, row }) => (
        <div 
          className="truncate hover:text-clip cursor-pointer" 
          title={value}
          onDoubleClick={() => onEditCell && onEditCell(row.original, 'videoTitle')}
        >
          {value || '-'}
        </div>
      ),
    },
    {
      Header: '提炼卖点',
      accessor: 'sellingPoints',
      width: 150,
      Cell: ({ value, row }) => (
        <div 
          className="truncate hover:text-clip cursor-pointer" 
          title={value}
          onDoubleClick={() => onEditCell && onEditCell(row.original, 'sellingPoints')}
        >
          {value || '-'}
        </div>
      ),
    },
    {
      Header: '角色',
      accessor: 'role',
      width: 100,
      Cell: ({ value, row }) => (
        <div 
          className="truncate cursor-pointer" 
          title={value}
          onDoubleClick={() => onEditCell && onEditCell(row.original, 'role')}
        >
          {value || '-'}
        </div>
      ),
    },
    {
      Header: '场景',
      accessor: 'scene',
      width: 100,
      Cell: ({ value, row }) => (
        <div 
          className="truncate cursor-pointer" 
          title={value}
          onDoubleClick={() => onEditCell && onEditCell(row.original, 'scene')}
        >
          {value || '-'}
        </div>
      ),
    },
    {
      Header: '宫格分镜',
      accessor: 'gridStoryboard',
      width: 150,
      Cell: ({ value, row }) => (
        <div 
          className="truncate hover:text-clip cursor-pointer" 
          title={value}
          onDoubleClick={() => onEditCell && onEditCell(row.original, 'gridStoryboard')}
        >
          {value || '-'}
        </div>
      ),
    },
    {
      Header: '视频分镜',
      accessor: 'videoStoryboard',
      width: 150,
      Cell: ({ value, row }) => (
        <div 
          className="truncate hover:text-clip cursor-pointer" 
          title={value}
          onDoubleClick={() => onEditCell && onEditCell(row.original, 'videoStoryboard')}
        >
          {value || '-'}
        </div>
      ),
    },
    {
      Header: '宫格图',
      accessor: 'gridImage',
      width: 100,
      Cell: ({ value }) => (
        <div className="flex items-center justify-center">
          {value ? (
            <CheckCircle className="w-4 h-4 text-green-600" />
          ) : (
            <XCircle className="w-4 h-4 text-gray-400" />
          )}
        </div>
      ),
    },
    {
      Header: '图床URL',
      accessor: 'imageCdnUrl',
      width: 120,
      Cell: ({ value }) => (
        <div className="truncate text-xs" title={value}>
          {value ? (
            <span className="text-green-600 hover:underline cursor-pointer">
              已上传
            </span>
          ) : '未上传'}
        </div>
      ),
    },
    {
      Header: 'Video_ID',
      accessor: 'videoId',
      width: 120,
      Cell: ({ value }) => (
        <div className="text-xs font-mono text-text-secondary truncate" title={value}>
          {value || '-'}
        </div>
      ),
    },
    {
      Header: 'Video_URL',
      accessor: 'videoUrl',
      width: 120,
      Cell: ({ value }) => (
        <div className="truncate text-xs" title={value}>
          {value ? (
            <span className="text-purple-600 hover:underline cursor-pointer">
              已生成
            </span>
          ) : '未生成'}
        </div>
      ),
    },
    {
      Header: '下载状态',
      accessor: 'downloadStatus',
      width: 100,
      Cell: ({ value }) => renderStatusBadge(value || 'pending'),
    },
    {
      Header: '操作',
      width: 80,
      Cell: ({ row }) => (
        <div className="flex gap-1">
          <button
            onClick={() => onEditCell && onEditCell(row.original, 'edit')}
            className="p-1 hover:bg-card rounded transition-colors"
            title="编辑"
          >
            <Edit2 className="w-4 h-4 text-text-secondary" />
          </button>
          <button
            className="p-1 hover:bg-card rounded transition-colors"
            title="下载"
          >
            <Download className="w-4 h-4 text-text-secondary" />
          </button>
        </div>
      ),
    },
  ], [selectedTaskIds, onSelectTask, onEditCell]);

  const data = useMemo(() => tasks.map((task, index) => ({
    ...task,
    index,
  })), [tasks]);

  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    prepareRow,
    page,
    canPreviousPage,
    canNextPage,
    pageOptions,
    pageCount,
    gotoPage,
    nextPage,
    previousPage,
    setPageSize,
    state: { pageIndex, pageSize: currentPageSize },
  } = useTable(
    {
      columns,
      data,
      initialState: { pageIndex: 0, pageSize: 20 },
      autoResetPage: false,
    },
    useSortBy,
    usePagination,
    useRowSelect,
    hooks => {
      hooks.visibleColumns.push(columns => [
        {
          id: 'selection',
          Header: ({ getToggleAllRowsSelectedProps }) => (
            <div className="flex justify-center">
              <IndeterminateCheckbox {...getToggleAllRowsSelectedProps()} />
            </div>
          ),
          Cell: ({ row }) => (
            <div className="flex justify-center">
              <IndeterminateCheckbox {...row.getToggleRowSelectedProps()} />
            </div>
          ),
        },
        ...columns,
      ]);
    }
  );

  // 渲染状态徽章
  function renderStatusBadge(status) {
    const statusConfig = {
      pending: {
        icon: <Clock className="w-3 h-3 mr-1" />,
        className: 'status-pending',
        label: '待处理',
      },
      running: {
        icon: <AlertCircle className="w-3 h-3 mr-1" />,
        className: 'status-running',
        label: '进行中',
      },
      success: {
        icon: <CheckCircle className="w-3 h-3 mr-1" />,
        className: 'status-success',
        label: '已完成',
      },
      fail: {
        icon: <XCircle className="w-3 h-3 mr-1" />,
        className: 'status-fail',
        label: '失败',
      },
    };

    const config = statusConfig[status] || statusConfig.pending;

    return (
      <div className={`status-badge ${config.className} text-xs inline-flex`}>
        <span className="flex items-center">
          {config.icon}
          {config.label}
        </span>
      </div>
    );
  }

  return (
    <div className="clay-card">
      {/* 表格容器 */}
      <div className="overflow-x-auto" style={{ maxHeight: '500px' }}>
        <table
          {...getTableProps()}
          className="clay-table w-full"
        >
          <thead className="sticky top-0 z-10">
            {headerGroups.map(headerGroup => (
              <tr {...headerGroup.getHeaderGroupProps()}>
                {headerGroup.headers.map(column => (
                  <th
                    {...column.getHeaderProps(column.getSortByToggleProps())}
                    className="px-4 py-3 text-left text-sm font-semibold text-text-primary bg-card/90 backdrop-blur-sm"
                    style={{ width: column.width }}
                  >
                    <div className="flex items-center justify-between">
                      {column.render('Header')}
                      {column.canSort && (
                        <span className="ml-1">
                          {column.isSorted
                            ? column.isSortedDesc
                              ? ' 🔽'
                              : ' 🔼'
                            : ' ↕️'}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody {...getTableBodyProps()}>
            {page.map((row, i) => {
              prepareRow(row);
              return (
                <tr
                  {...row.getRowProps()}
                  className={classNames(
                    'hover:bg-card/50 transition-colors duration-150',
                    selectedTaskIds.has(row.original.id) && 'bg-card/70'
                  )}
                >
                  {row.cells.map(cell => (
                    <td
                      {...cell.getCellProps()}
                      className="px-4 py-2 text-sm text-text-primary border-b border-gray-200/30"
                      style={{ maxWidth: cell.column.width }}
                    >
                      {cell.render('Cell')}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 分页控件 */}
      <div className="flex items-center justify-between mt-4 px-4 py-3 border-t border-gray-200/30">
        <div className="flex items-center gap-2">
          <span className="text-sm text-text-secondary">
            显示{' '}
            <select
              value={currentPageSize}
              onChange={e => setPageSize(Number(e.target.value))}
              className="clay-input py-1 text-sm mx-1"
            >
              {[10, 20, 30, 40, 50].map(pageSize => (
                <option key={pageSize} value={pageSize}>
                  每页 {pageSize} 条
                </option>
              ))}
            </select>
            {' '}共 {data.length} 条任务
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => gotoPage(0)}
            disabled={!canPreviousPage}
            className="clay-button p-2 disabled:opacity-30"
          >
            {'<<'}
          </button>
          <button
            onClick={() => previousPage()}
            disabled={!canPreviousPage}
            className="clay-button p-2 disabled:opacity-30"
          >
            {'<'}
          </button>

          <span className="mx-2 text-sm text-text-secondary">
            第{' '}
            <input
              type="number"
              defaultValue={pageIndex + 1}
              onChange={e => {
                const page = e.target.value ? Number(e.target.value) - 1 : 0;
                gotoPage(page);
              }}
              className="clay-input w-12 text-center py-1 text-sm"
            />
            {' '}页，共 {pageOptions.length} 页
          </span>

          <button
            onClick={() => nextPage()}
            disabled={!canNextPage}
            className="clay-button p-2 disabled:opacity-30"
          >
            {'>'}
          </button>
          <button
            onClick={() => gotoPage(pageCount - 1)}
            disabled={!canNextPage}
            className="clay-button p-2 disabled:opacity-30"
          >
            {'>>'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskTable;
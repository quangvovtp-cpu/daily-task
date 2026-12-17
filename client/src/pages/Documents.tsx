import StatusBadge from "../components/layout/StatusBadge";

export default function Documents() {
  return (
    <div className="p-4 lg:p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Documents</h1>
        <StatusBadge />
      </div>

      <div className="bg-white border border-gray-100 rounded-2xl p-6">
        <h2 className="text-lg font-semibold mb-4">Project Documentation</h2>
        <p className="text-sm text-gray-600 mb-4">
          Trang này sẽ chứa tài liệu hướng dẫn sử dụng, API docs, và ghi chú dự án.
        </p>

        <div className="space-y-3">
          <div className="p-4 bg-gray-50 rounded-xl">
            <h3 className="font-medium text-sm mb-2">📋 User Guide</h3>
            <p className="text-xs text-gray-500">Hướng dẫn sử dụng app cho người dùng cuối</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-xl">
            <h3 className="font-medium text-sm mb-2">🔌 API Reference</h3>
            <p className="text-xs text-gray-500">Tài liệu các endpoint backend</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-xl">
            <h3 className="font-medium text-sm mb-2">📝 Changelog</h3>
            <p className="text-xs text-gray-500">Lịch sử cập nhật và thay đổi</p>
          </div>
        </div>

        <p className="text-xs text-gray-400 mt-6">
          💡 Tính năng này đang được phát triển. Bạn có thể thêm nội dung markdown hoặc tích hợp CMS sau.
        </p>
      </div>
    </div>
  );
}

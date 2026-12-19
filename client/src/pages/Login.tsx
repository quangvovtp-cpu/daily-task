if (!nick?.trim() || !password) {
  setError('Vui lòng nhập đủ tên và mật khẩu');
  return;
}

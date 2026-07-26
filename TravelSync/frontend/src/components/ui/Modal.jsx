function Modal({ isOpen, children }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center">
      <div className="bg-white rounded-2xl p-6 w-full max-w-lg">
        {children}
      </div>
    </div>
  );
}

export default Modal;
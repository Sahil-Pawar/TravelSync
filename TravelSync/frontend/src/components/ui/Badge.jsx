function Badge({ children }) {
  return (
    <span className="inline-flex items-center bg-blue-100 text-blue-700 px-4 py-2 rounded-full font-medium">
      {children}
    </span>
  );
}

export default Badge;
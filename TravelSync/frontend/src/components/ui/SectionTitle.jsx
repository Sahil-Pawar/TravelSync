function SectionTitle({ title, subtitle }) {
  return (
    <div className="text-center mb-16">
      <h2 className="text-4xl md:text-5xl font-bold">{title}</h2>

      <p className="mt-4 text-gray-600 max-w-3xl mx-auto">
        {subtitle}
      </p>
    </div>
  );
}

export default SectionTitle;
const steps = [
  "Details",
  "Budget",
  "Members",
  "Stay",
  "Review",
];

function Stepper({ currentStep }) {
  return (
    <div className="mb-10">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => (
          <div
            key={step}
            className="flex-1 flex flex-col items-center"
          >
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold
              ${
                index <= currentStep
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-500"
              }`}
            >
              {index + 1}
            </div>

            <p className="mt-3 text-sm">
              {step}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Stepper;
import { useState } from "react";

function MembersStep({ formData, setFormData }) {
  const [member, setMember] = useState("");

  const addMember = () => {
    if (member.trim() === "") {
      return;
    }

    setFormData({
      ...formData,
      members: [...formData.members, member.trim()],
    });

    setMember("");
  };

  const removeMember = (index) => {
    const updatedMembers = formData.members.filter(
      (_, i) => i !== index
    );

    setFormData({
      ...formData,
      members: updatedMembers,
    });
  };

  return (
    <div className="space-y-6">

      <h2 className="text-2xl font-semibold">
        Travel Members
      </h2>

      <p className="text-gray-500">
        Add the people who will be travelling with you.
      </p>

      {/* Add Member */}
      <div className="flex gap-3">

        <input
          type="text"
          placeholder="Enter member name"
          className="flex-1 border rounded-xl p-3"
          value={member}
          onChange={(e) => setMember(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              addMember();
            }
          }}
        />

        <button
          type="button"
          onClick={addMember}
          className="bg-blue-600 text-white px-6 rounded-xl hover:bg-blue-700 transition"
        >
          Add
        </button>

      </div>

      {/* Members List */}
      <div className="space-y-3">

        {formData.members.length === 0 ? (
          <p className="text-gray-400 text-center py-6">
            No members added yet.
          </p>
        ) : (
          formData.members.map((m, index) => (

            <div
              key={index}
              className="flex justify-between items-center border rounded-xl p-3"
            >

              <span className="font-medium">
                {m}
              </span>

              <button
                type="button"
                className="text-red-500 hover:text-red-700"
                onClick={() => removeMember(index)}
              >
                Remove
              </button>

            </div>

          ))
        )}

      </div>

    </div>
  );
}

export default MembersStep;
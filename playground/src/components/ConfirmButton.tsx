import { useConfirm } from "react-async-confirm";

function ConfirmButton() {
    const confirm = useConfirm();

    const handleClick = async () => {
        const result = await confirm({
            title: "Delete recording?",
            description: "This cannot be undone.",
            closeOnEscape: true,
            closeOnOutsideClick: true,
        });

        if (result.confirmed) {
            console.log("User confirmed");
        } else {
            console.log("User cancelled:", result.cancelled);
        }
    };

    return (
        <button onClick={handleClick}>
            Delete
        </button>
    );
}


export default ConfirmButton
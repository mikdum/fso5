import { useState } from "react";

function Togglable({ buttonLabel, children }) {
	const [visible, setVisible] = useState(false);

	return (
		<div>
			{visible && <div>{children}</div>}
			<button onClick={() => setVisible(!visible)}>
				{visible ? "cancel" : buttonLabel}
			</button>
		</div>
	);
}

export default Togglable;
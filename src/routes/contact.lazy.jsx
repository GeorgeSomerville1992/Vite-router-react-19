import { createLazyFileRoute } from '@tanstack/react-router'
import { useMutation } from '@tanstack/react-query';
import postContact from '../api/postContact';
import { useFormStatus } from 'react-dom';

export const Route = createLazyFileRoute('/contact')({
  component: ContactRoute,
});
// example of unControlled form with react-query mutation
function ContactRoute () {
  const mutation = useMutation({
    mutationFn: function(formData) {
      return postContact (
        formData.get('name'),
        formData.get('email'),
        formData.get('message')
      )
    },
    onSuccess: () => {
      alert('Message sent successfully!');
    },
    onError: (error) => {
      alert(`Error sending message: ${error.message}`);
    }
  });
  return (
    <div className="contact">
      <h2>Contact</h2>
      {mutation.isSuccess ? (
        <h3> Submitted! </h3>
      ): (
        <form action={mutation.mutate}>
          <ContactInput type="text" name="name" placeHolder="Name" />
          <ContactInput type="text" name="name" id="name" required />
          <input type="email" name="email" id="email" required />
          <textarea name="message" id="message" required></textarea>
          <button>Send</button>
        </form>
      )}
    </div>
  );
}

function ContactInput(props) {
  const { pending } = useFormStatus();
  return (
  <input
    disabled={pending}
    name={props.name}
    type={props.type}
    placeHolder={props.placeHolder}
    />
  )
}
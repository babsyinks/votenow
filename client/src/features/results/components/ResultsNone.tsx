import Block from "components/ui/Block";
import Button from "components/ui/Button";
import Heading from "components/ui/Heading";
import Paragraph from "components/ui/Paragraph";
import Container from "layout/Container";
import { CircleQuestionMark, House } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface ResultsNoneProps {
  heading: string;
  content: string;
}

export default function ResultsNone({ heading, content }: ResultsNoneProps) {
  const navigate = useNavigate();
  return (
    <Container height="auto" width="100%">
      <Heading type="h1" className="text-red-cool ta-center">
        {heading}
      </Heading>
      <Paragraph className="p-10p w-50p">{content}</Paragraph>
      <Heading type="h2" className="p-10p">
        What Would You Like To Do?
      </Heading>
      <Block type="flex-horz-sb">
        <Button
          className="primary-btn m-20p ml-5p"
          onClick={() => navigate("/")}
        >
          <House aria-hidden="true" />
          Go To Home Page
        </Button>
        <Button
          className="secondary-btn mr-5p"
          onClick={() => navigate("/help")}
        >
          <CircleQuestionMark aria-hidden="true" />
          Go To Help Page
        </Button>
      </Block>
    </Container>
  );
}

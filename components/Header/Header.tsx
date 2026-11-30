import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { useRouter } from "@lib/router";
import { useSession, signIn, signOut } from "@lib/auth-client";
import Cookies from "js-cookie";
import LogoutIcon from "@mui/icons-material/Logout";
import { GitSt } from "@services/gitstory";
import Dialog from "@components/Dialog/Dialog";
import SignWithGitHub from "@components/Buttons/SignWithGitHub";
import { getExampleRepo } from "@services/example_repos";

export default function Header({ withLeftPart = true, withPaddings = false, ...props }) {
  const { data: session, status } = useSession();

  const [headerSearchValue, setHeaderSearchValue] = useState([]);
  const [apiUsageCounter, setApiUsageCounter] = useState(0);
  const [openApiPopup, setOpenApiPopup] = React.useState(false);

  const router = useRouter();

  // <head> tags are rendered by the Astro layout; keep the title in sync when
  // the page changes it on the client (e.g. once a repo has loaded).
  useEffect(() => {
    if (props.title) document.title = `${props.title} | GitStory `;
  }, [props.title]);

  const handleHeaderSearchTextChange = (e) => {
    let parsedValues = e.target.value.split("/");
    setHeaderSearchValue(parsedValues);
  };

  async function checkApiUsage() {
    const GitStory = new GitSt();
    GitStory.init({ client: "github", owner: "swve", repo: "framestack" });
    let api_usage_counter = await GitStory.getApiUsage();
    setApiUsageCounter(api_usage_counter);
    const visitor_limitation = 60;
    const signed_user_limitation = 5000;
    let api_limitation = session ? signed_user_limitation : visitor_limitation;
    if (apiUsageCounter > api_limitation) {
      setOpenApiPopup(true);
    } else {
      setOpenApiPopup(false);
    }
  }

  async function saveGitHubSessionToCookie() {
    session ? Cookies.set("github_at", session.accessToken) : Cookies.remove("github_at");
  }

  const keyPress = (e) => {
    if (e.keyCode == 13) {
      router.push("/calendar/github/" + headerSearchValue[0] + "/" + headerSearchValue[1]);
    }
  };

  const goHome = () => {
    router.push("/");
  };

  saveGitHubSessionToCookie();
  if (props.disable_api_usage_check) {
    //setOpenApiPopup(true);
  } else {
    checkApiUsage();
  }

  const ProfileBox = () => {
    if (status === "loading") {
      return <SignWithGitHub withLoading onclick={() => signIn()}></SignWithGitHub>;
    }
    if (session) {
      return (
        <SessionWrapper>
          <span>{session.user.name}</span>
          <img alt="Profile photo" src={session.user.image}></img>
          <a href="#" onClick={() => signOut()}>
            <LogoutIcon sx={{ fontSize: 17 }} />
          </a>
        </SessionWrapper>
      );
    } else {
      return (
        <>
          <SignWithGitHub onclick={() => signIn()}> </SignWithGitHub>
        </>
      );
    }
  };

  return (
    <HeaderWrapper withPaddings={withPaddings}>
      <LeftWrapper withLeftPart={withLeftPart}>
        <img onClick={goHome} alt="GitStory logo" src="/img/index_logo.png" width="120" height="34" />
        <SearchBoxHeader
          onKeyDown={keyPress}
          onChange={handleHeaderSearchTextChange}
          placeholder={"Explore GitHub projects, e.g. : " + getExampleRepo()}
        ></SearchBoxHeader>
      </LeftWrapper>
      <RightWrapper>
        <ProfileBox></ProfileBox>
      </RightWrapper>

      {/* POPUP */}
      <Dialog visible={openApiPopup}></Dialog>
    </HeaderWrapper>
  );
}

const SearchBoxHeader = styled.input`
  background: linear-gradient(0deg, rgba(0, 0, 0, 0.37), rgba(0, 0, 0, 0.37));
  border: 1px solid rgb(255 255 255 / 0%);
  box-sizing: border-box;
  border-radius: 7px;
  padding-left: 16px;
  font-size: 14px;
  margin-left: 20px;
  width: 600px;
  height: 40px;
  color: white;
  transition: all 0.3s ease-in-out;

  @media (max-width: 768px) {
    width: 80%;
  }

  &:focus {
    outline: none;
    width: 700px;
    font-size: 16px;
  }
  ::placeholder {
    color: rgba(255, 255, 255, 0.13);
  }
`;

const SessionWrapper = styled.div`
  justify-content: space-between;
  //center horizontal
  display: flex;
  align-items: center;

  a {
    cursor: pointer;
  }

  span {
    margin-right: 20px;
    font-size: 13px;
  }

  img {
    width: 30px;
    border-radius: 25px;
    margin-right: 20px;
  }
`;
const RightWrapper = styled.div`
  @media (max-width: 768px) {
    margin: auto;
    margin-bottom: 30px;
  }
`;
// CSS
const HeaderWrapper: any = styled.div`
  display: flex;
  justify-content: space-between;
  padding-left: ${(props: any) => (props.withPaddings === true ? 130 : 0)}px;
  padding-right: ${(props: any) => (props.withPaddings === true ? 130 : 0)}px;
  padding-top: ${(props: any) => (props.withPaddings === true ? 30 : 0)}px;

  @media (max-width: 768px) {
    flex-direction: column-reverse;
    padding-left: ${(props: any) => (props.withPaddings === true ? 60 : 0)}px;
    padding-right: ${(props: any) => (props.withPaddings === true ? 60 : 0)}px;
  }
`;

const LeftWrapper: any = styled.div`
  opacity: ${(props: any) => (props.withLeftPart === true ? 1 : 0)};
  display: flex;
  img {
    cursor: pointer;
    justify-self: center;
    margin-top: 5px;
  }
`;

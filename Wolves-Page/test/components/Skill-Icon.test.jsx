it("restablece la escala cuando el cursor se aleja", () => {
  const { button, rectSpy, rerender } = renderWithPosition({
    x: 120,
    y: 120,
  });

  expect(button.querySelector("img")).toHaveStyle({
    transform: "scale(1.5)",
  });

  rerender(
    <SkillIcon
      skill={createSkill()}
      mousePosition={{ x: 300, y: 300 }}
      isSidebarHovering={false}
    />,
  );

  expect(rectSpy).toHaveBeenCalledTimes(2);

  expect(button.querySelector("img")).toHaveStyle({
    transform: "scale(1)",
  });
});

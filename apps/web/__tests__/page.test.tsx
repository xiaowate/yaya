import { render, screen } from '@testing-library/react';
import HomePage from '@/app/page';

describe('HomePage', () => {
  it('renders key sections and CTA forms', () => {
    render(<HomePage />);

    expect(
      screen.getByRole('heading', {
        name: /英语开口入门/,
      }),
    ).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: '四步学习闭环' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '核心功能' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '常见问题' })).toBeInTheDocument();

    expect(screen.getAllByRole('button', { name: '免费领取口语训练计划' })).toHaveLength(2);
  });

  it('contains anchor navigation links', () => {
    render(<HomePage />);

    expect(screen.getByRole('link', { name: '学习难点' })).toHaveAttribute('href', '#pain-points');
    expect(screen.getByRole('link', { name: '课程示例' })).toHaveAttribute('href', '#course-example');
    expect(screen.getByRole('link', { name: '免费领取' })).toHaveAttribute('href', '#final-cta');
  });
});
